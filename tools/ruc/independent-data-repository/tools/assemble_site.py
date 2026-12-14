"""Assemble full/Fast data without application bytes or a MID application lock."""
import argparse
import json
import os
from pathlib import Path,PurePosixPath
import shutil
import sys
import subprocess
import re
import tarfile
from data_plane import LIMIT,archive_available,digest,inventory,packed,previous_pointer,read_public,stage
from fast_plane import verify_fast_bytes,fast_objects,rollback_identity,fast_reference


def extract_archive(archive_dir,target):
    archives=list(Path(archive_dir).glob('*'))
    if len(archives)!=1 or not archives[0].is_file():raise ValueError('one authenticated Pages archive required')
    seen=set();size=0;target=Path(target)
    with tarfile.open(archives[0],mode='r:*') as tar:
        for entry in tar:
            path=PurePosixPath(entry.name)
            if path.is_absolute() or '..' in path.parts or '\\' in entry.name or path in seen or not(entry.isdir() or entry.isfile()):raise ValueError('unsafe data Pages archive')
            seen.add(path);size+=entry.size
            if size>=LIMIT:raise ValueError('data baseline archive budget')
            tar.extract(entry,target,filter='data')


def baseline(archive_dir,target):
    target=Path(target);extract_archive(archive_dir,target)
    public=previous_pointer()
    if not public or (target/'latest.json').read_bytes()!=public[0]:raise ValueError('archived/public full/Fast root drift')
    raw=public[1];meta=public[2]
    for row in inventory(meta):
        file=target/row['key']
        if file.is_symlink() or file.stat().st_size!=row['bytes'] or digest(file.read_bytes())!=row['sha256']:raise ValueError('archived full original bytes')
    ref=json.loads(public[0]).get('fastSnapshot')
    if ref:
        fast_reference(ref)
        original=(target/ref['key']).read_bytes()
        if digest(original)!=ref['sha256'] or len(original)!=ref['bytes'] or (target/'fast/paged-shadow.json').read_bytes()!=original:raise ValueError('archived Fast immutable bytes')
        verify_fast_bytes(target,json.loads(original))
        proof=(target/'fast/publisher-proof.v3.json').read_bytes()
        if digest(proof)!=ref['proofSha256'] or len(proof)!=ref['proofBytes']:raise ValueError('archived Fast signature bytes')
    return public


def assemble(lane):
    old=baseline('data-baseline','baseline-site')
    if lane=='fast':
        sys.path.insert(0,str(Path('.mid/tools/ruc').resolve()))
        from ruc_fast_pages_preserve import validate_native_reader_contract
        from ruc_fast_pages_overlay import run_date
        rollback=os.environ.get('ROLLBACK_RUN_ID','')
        if rollback:
            current=json.loads(old[0]);active=current.get('fastSnapshot',{})
            if current.get('snapshot',{}).get('sha256')!=os.environ.get('ROLLBACK_EXPECTED') or active.get('sha256')!=os.environ.get('ROLLBACK_FAST_EXPECTED'):
                raise ValueError('explicit full/Fast rollback active identity mismatch')
            extract_archive('rollback-baseline','rollback-site')
            source=Path('rollback-site/fast')
            issued=json.loads((source/'publisher-proof.v3.json').read_bytes())
            old_decoder=issued.get('decoderSha','')
            if not re.fullmatch('[a-f0-9]{40}',old_decoder):raise ValueError('original rollback decoder identity')
            subprocess.run(['git','-C','.mid','fetch','--no-tags','--depth=128','origin',old_decoder],check=True,timeout=60)
            subprocess.run(['git','-C','.mid','merge-base','--is-ancestor',old_decoder,'HEAD'],check=True,timeout=30)
            subprocess.run(['git','-C','.mid','worktree','add','--detach','../.mid-rollback-decoder',old_decoder],check=True,timeout=60)
            from prepared_snapshot import compatibility
            if compatibility(Path('.mid'))!=compatibility(Path('.mid-rollback-decoder')):raise ValueError('rollback science source no longer compatible')
        else:source=Path('fast-package/ruc/fast')
        raw=(source/'paged-shadow.json').read_bytes();meta=json.loads(raw)
        validate_native_reader_contract(meta,run_date(meta['run']))
        prior=json.loads(old[0]).get('fastSnapshot')
        if rollback:rollback_identity(json.loads(old[0]),raw,os.environ.get('ROLLBACK_EXPECTED'),os.environ.get('ROLLBACK_FAST_EXPECTED'))
        elif prior and run_date(meta['run'])<=run_date(prior['run']):raise ValueError('Fast must advance published original run')
        shutil.copytree('baseline-site','site',ignore=lambda d,n:{'fast'} if Path(d)==Path('baseline-site') and 'fast' in n else set())
        shutil.copytree(source,'site/fast')
        if rollback:(Path('site/fast')/'publisher-proof.v3.json').unlink()
        verify_fast_bytes('site',meta)
        # Full snapshot remains bit-identical; only Fast issuance is pending.
        proof={'run':meta['run'],'fastManifestSha256':digest(raw),'publicationAuthorized':False,'originalRollbackRunId':rollback or None}
        Path('fast-admission.json').write_bytes(packed(proof))
        for f in ['producer.json','admission.json','js-admission.json','artifact.json']:Path(f).write_bytes(packed({'schema':'mid.independent-fast-stage.v1','originalDecoderSha':old_decoder if rollback else os.environ['MID_DECODER_SHA'],'run':meta['run'],'signingPending':True}))
        publication={'snapshotSha256':digest(old[1]),'run':old[2]['run'],'appBuild':False,'recalculated':not bool(rollback),'rollbackOriginalRunId':rollback or None}
    else:
        publication=stage('snapshot','site',previous=old,archive=json.loads(Path('archive.json').read_bytes()),archive_check=archive_available,rollback_expected=os.environ.get('ROLLBACK_EXPECTED') or None)
        ref=json.loads(old[0]).get('fastSnapshot')
        if ref:
            fast_reference(ref)
            shutil.copytree('baseline-site/fast','site/fast')
            shutil.copyfile(Path('baseline-site')/ref['key'],Path('site')/ref['key'])
            pointer=json.loads(Path('site/latest.json').read_bytes());pointer['fastSnapshot']=ref
            Path('site/latest.json').write_bytes(packed(pointer))
    size=sum(p.stat().st_size for p in Path('site').rglob('*') if p.is_file())
    if size>=LIMIT:raise ValueError('independent full/Fast site budget')
    if read_public('latest.json')!=old[0]:raise ValueError('data root changed before commit')
    publication['previousRootSha256']=digest(old[0])
    publication['rootSha256']=digest(Path('site/latest.json').read_bytes())
    publication['siteBytes']=size
    Path('publication.json').write_bytes(packed(publication))

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--lane',choices=['full','fast'],required=True);assemble(parser.parse_args().lane)
