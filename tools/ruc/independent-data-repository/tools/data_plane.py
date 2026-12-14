"""Independent RUC publication; never builds or deploys the MID application.

The caller must authenticate and admit the original producer with the promoted
MID Python AND JS validators before calling stage(). This module preserves raw
wire metadata and content hashes; the root pointer is legacy-reader compatible.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

CONTRACT = 'ruc-schema-v1'
BASE = 'https://meteomartini.github.io/MID-Data/'
LIMIT = 950_000_000
MAX_JSON = 8_000_000
SHA = re.compile(r'^[a-f0-9]{64}$')
LEASE = dt.timedelta(hours=4, minutes=5)


def packed(value):
    return (json.dumps(value, sort_keys=True, separators=(',', ':'))+'\n').encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def instant(value):
    stamp = dt.datetime.fromisoformat(value.replace('Z', '+00:00'))
    return stamp.replace(tzinfo=dt.timezone.utc) if stamp.tzinfo is None else stamp.astimezone(dt.timezone.utc)


def safe_key(key):
    return (isinstance(key, str) and len(key) <= 1024 and key.startswith('runs/')
            and all(c.isascii() and (c.isalnum() or c in '/_.-') for c in key)
            and all(p not in ('', '.', '..') for p in key.split('/')))


def inventory(meta):
    if meta.get('schema') != 'mid.dwd.ruc.grid.v2' or meta.get('storageProfile') != 'pages-lossless-v1':
        raise ValueError('unsupported wire schema/profile')
    rows = meta.get('pages', {}).get('objects')
    if not isinstance(rows, list) or not rows or len(rows) > 20000:
        raise ValueError('invalid object inventory')
    seen = set()
    for row in rows:
        key = row.get('key')
        if (not safe_key(key) or key.casefold() in seen or type(row.get('bytes')) is not int
                or not 0 < row['bytes'] < 900_000_000 or not SHA.fullmatch(str(row.get('sha256', '')))):
            raise ValueError('invalid object descriptor')
        seen.add(key.casefold())
    for key in seen:
        if any('/'.join(key.split('/')[:i]) in seen for i in range(1, len(key.split('/')))):
            raise ValueError('file/directory collision')
    if sum(r['bytes'] for r in rows) != meta['pages'].get('publishedBytes'):
        raise ValueError('object total mismatch')
    return rows


def read_public(key, limit=MAX_JSON, *, fetcher=None, sleeper=time.sleep):
    if not (key == 'latest.json' or key == 'catalog.json' or safe_key(key)
            or re.fullmatch(r'snapshots/(?:fast-)?[a-f0-9]{64}\.json', key)
            or re.fullmatch(r'fast/(?:paged-shadow\.json|publisher-proof\.v3\.json|pages/20\d{6}T\d{4}/(?:lookup|deterministic|rapid-5m|rapid-15m)/\d{4}(?:\.gzip)?\.bin)',key)):
        raise ValueError('unsafe remote key')
    request = urllib.request.Request(BASE+key+'?mid_data_read='+str(dt.datetime.now().timestamp()),
                                     headers={'Accept-Encoding': 'identity', 'Cache-Control': 'no-cache'})
    fetcher=fetcher or urllib.request.urlopen
    for attempt in range(4):
        try:
            with fetcher(request, timeout=30) as response:
                if response.geturl().split('?')[0] != BASE+key:
                    raise ValueError('unexpected redirect')
                data = response.read(limit+1)
            break
        except urllib.error.HTTPError as error:
            if error.code not in (429,500,502,503,504) or attempt==3:raise
        except (urllib.error.URLError,TimeoutError):
            if attempt==3:raise
        sleeper(2**attempt+(int(digest(key.encode())[:4],16)%250)/1000)
    if len(data) > limit:
        raise ValueError('remote object exceeds descriptor')
    return data


def await_public_root(expected, *, fetch, sleeper=time.sleep):
    target=expected.get('rootSha256')
    predecessor=expected.get('previousRootSha256')
    if not SHA.fullmatch(str(target)) or not SHA.fullmatch(str(predecessor)):
        raise ValueError('invalid staged or previous root identity')
    # Pages can briefly serve the exact pre-deployment root after GitHub reports
    # deployment success. An unknown root must never count as propagation.
    for delay in (0, 2, 4, 8, 16, 30, 30):
        if delay:
            sleeper(delay)
        raw=fetch('latest.json')
        actual=digest(raw)
        if actual==target:
            return raw
        if actual!=predecessor:
            raise ValueError('unexpected public deployment root')
    raise ValueError('staged deployment root did not become visible')


def verify_public(expected):
    if 'rootSha256' in expected or 'previousRootSha256' in expected:
        previous=validate_pointer(await_public_root(expected, fetch=read_public))
    else:
        previous=previous_pointer()
    if not previous or digest(previous[1])!=expected['snapshotSha256']:
        raise ValueError('public deployment identity mismatch')
    pointer=json.loads(previous[0])
    if 'fastSha256' in expected and pointer.get('fastSnapshot',{}).get('sha256')!=expected['fastSha256']:
        raise ValueError('public Fast deployment identity mismatch')
    rows=inventory(previous[2])
    def verify(row):
        data=read_public(row['key'],row['bytes'])
        if len(data)!=row['bytes'] or digest(data)!=row['sha256']:
            raise ValueError('public object integrity: '+row['key'])
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(verify,rows))
    # A pointer change during readback is not proof of this publication.
    from fast_plane import verify_public_fast
    fast=verify_public_fast(json.loads(previous[0]))
    if read_public('latest.json')!=previous[0]:raise ValueError('public pointer changed during readback')
    return {**fast,'snapshotSha256':expected['snapshotSha256'],'rootSha256':digest(previous[0]),'objects':len(rows),
            'verifiedPublicBytes':sum(r['bytes'] for r in rows),'deploymentRepeated':False}


def previous_pointer():
    try:
        raw = read_public('latest.json')
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return None
        raise
    return validate_pointer(raw)


def validate_pointer(raw):
    pointer = json.loads(raw)
    if pointer.get('dataContract') != CONTRACT:
        raise ValueError('unknown active data contract')
    ref = pointer.get('snapshot', {})
    sha = ref.get('sha256', '')
    if not SHA.fullmatch(sha) or ref.get('key') != f'snapshots/{sha}.json':
        raise ValueError('invalid active snapshot reference')
    immutable = read_public(ref['key'])
    if digest(immutable) != sha or len(immutable) != ref.get('bytes'):
        raise ValueError('active immutable manifest integrity')
    meta = json.loads(immutable)
    if {k: v for k, v in pointer.items() if k not in ('dataContract', 'snapshot', 'fastSnapshot')} != meta:
        raise ValueError('pointer/immutable manifest mismatch')
    inventory(meta)
    return raw, immutable, meta


def stage(source, output, *, previous=None, fetch=read_public, now=None, archive=None, archive_check=None, rollback_expected=None):
    """Assemble a new site in isolation. Never mutate the input or live pointer.

    Keep the immediate previous snapshot for rollback and every advertised
    snapshot with an unexpired reader lease. Capacity failure preserves live.
    """
    source, output = Path(source), Path(output)
    if source.is_symlink() or output.exists() or output.is_symlink() or output.resolve().is_relative_to(source.resolve()):
        raise ValueError('source/output must be disjoint safe directories')
    now = now or dt.datetime.now(dt.timezone.utc)
    if now.tzinfo is None:
        raise ValueError('aware clock required')
    raw = (source/'latest.json').read_bytes()
    meta = json.loads(raw)
    rows = inventory(meta)
    age = now-instant(meta['run'])
    if age < -dt.timedelta(minutes=5) or age > dt.timedelta(hours=4):
        raise ValueError('candidate outside freshness window')
    sha = digest(raw)
    retained = {}
    catalog = {'schema': 'mid.ruc.data-catalog.v1', 'dataContract': CONTRACT, 'snapshots': []}
    if rollback_expected and (not previous or not SHA.fullmatch(rollback_expected)
                              or digest(previous[1]) != rollback_expected):
        raise ValueError('rollback active identity mismatch')
    if previous:
        old_pointer, old_raw, old = previous
        if instant(old['run']) > instant(meta['run']) and not rollback_expected:
            raise ValueError('older candidate cannot replace active run')
        if instant(old['run']) == instant(meta['run']) and digest(old_raw) != sha and not rollback_expected:
            raise ValueError('same-run mutation requires a new qualified data revision')
        old_catalog = json.loads(fetch('catalog.json'))
        if old_catalog.get('schema') != catalog['schema'] or old_catalog.get('dataContract') != CONTRACT:
            raise ValueError('invalid retained catalog')
        entries = old_catalog.get('snapshots')
        if not isinstance(entries, list) or not 1 <= len(entries) <= 32:
            raise ValueError('invalid snapshot retention inventory')
        if not any(e.get('sha256') == digest(old_raw) for e in entries):
            raise ValueError('active snapshot missing from retention catalog')
        for entry in entries:
            h = entry.get('sha256', '')
            if not SHA.fullmatch(h) or h in retained:
                raise ValueError('invalid/duplicate retained snapshot')
            expiry = instant(entry['retainUntil'])
            if h == digest(old_raw) or expiry > now:
                data = old_raw if h == digest(old_raw) else fetch(f'snapshots/{h}.json')
                if digest(data) != h:
                    raise ValueError('retained manifest integrity')
                retained[h] = (data, json.loads(data), entry)
    # Renew the active snapshot's reader lease on each successful publication.
    entry = {'sha256': sha, 'run': meta['run'], 'retainUntil': (now+LEASE).isoformat()}
    if archive is not None:
        if archive.get('manifestSha256') != sha:
            raise ValueError('archive/manifest identity mismatch')
        entry['archive'] = archive
    retained[sha] = (raw, meta, entry)
    def objects_for(manifests):
        objects = {}
        for _, manifest, _ in manifests.values():
            for row in inventory(manifest):
                existing = objects.setdefault(row['key'], row)
                if existing != row:
                    raise ValueError('immutable object key collision')
        return objects
    all_objects = objects_for(retained)
    pointer = dict(meta, dataContract=CONTRACT,
                   snapshot={'key': f'snapshots/{sha}.json', 'sha256': sha, 'bytes': len(raw)})
    catalog['snapshots'] = [v[2] for _, v in sorted(retained.items())]
    catalog_bytes, pointer_bytes = packed(catalog), packed(pointer)
    size = sum(r['bytes'] for r in all_objects.values())+sum(len(v[0]) for v in retained.values())+len(catalog_bytes)+len(pointer_bytes)
    if size >= LIMIT:
        # Pages cannot hold two current ~530MB archives. Never overwrite an
        # immutable URL or truncate fields. Eviction requires authenticated,
        # unexpired original rollback artifacts for every removed snapshot.
        removed = [v for h, v in retained.items() if h != sha]
        if not removed or archive_check is None or any(not archive_check(v[2]) for v in removed):
            raise ValueError('retained snapshots exceed Pages budget; live data preserved')
        retained = {sha: retained[sha]}
        all_objects = objects_for(retained)
        catalog['snapshots'] = [entry]
        catalog['archivedSnapshots'] = [v[2] for v in removed]
        catalog_bytes = packed(catalog)
        size = sum(r['bytes'] for r in all_objects.values())+len(raw)+len(catalog_bytes)+len(pointer_bytes)
        if size >= LIMIT:
            raise ValueError('active snapshot exceeds Pages budget')
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='.mid-data-', dir=output.parent) as tmp:
        target = Path(tmp)/'site'
        target.mkdir()
        def copy(row):
            local = source/row['key']
            if local.is_symlink():
                raise ValueError('symlink object')
            data = local.read_bytes() if local.is_file() else fetch(row['key'], row['bytes'])
            if len(data) != row['bytes'] or digest(data) != row['sha256']:
                raise ValueError('object integrity: '+row['key'])
            dest = target/row['key']
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            list(pool.map(copy, all_objects.values()))
        (target/'snapshots').mkdir()
        for h, (data, _, _) in retained.items():
            (target/f'snapshots/{h}.json').write_bytes(data)
        (target/'catalog.json').write_bytes(catalog_bytes)
        # Install pointer only after every referenced byte is verified.
        (target/'latest.json').write_bytes(pointer_bytes)
        if previous and fetch('latest.json') != previous[0]:
            raise ValueError('active data changed while staging')
        os.rename(target, output)
    return {'dataContract': CONTRACT, 'snapshotSha256': sha, 'run': meta['run'],
            'siteBytes': size, 'retainedSnapshots': len(retained), 'objects': len(all_objects),
            'appBuild': False, 'recalculated': False, 'rollbackExpected': rollback_expected}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--snapshot', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--archive', required=True, type=Path)
    parser.add_argument('--rollback-expected', default='')
    args = parser.parse_args()
    print(json.dumps(stage(args.snapshot, args.output, previous=previous_pointer(),
                           archive=json.loads(args.archive.read_bytes()), archive_check=archive_available,
                           rollback_expected=args.rollback_expected or None)))


def archive_available(entry):
    """Authenticate rollback availability through original GitHub artifact ID/digest."""
    archive = entry.get('archive', {})
    artifact_id = archive.get('id')
    repository = archive.get('repository', 'MeteoMartini/MID')
    if (type(artifact_id) is not int or artifact_id < 1
            or repository not in ('MeteoMartini/MID', 'MeteoMartini/MID-Data')
            or archive.get('manifestSha256') != entry.get('sha256')
            or not re.fullmatch(r'sha256:[a-f0-9]{64}', str(archive.get('digest', '')))):
        return False
    request = urllib.request.Request(f'https://api.github.com/repos/{repository}/actions/artifacts/{artifact_id}',
                headers={'Authorization': 'Bearer '+os.environ['GITHUB_TOKEN'], 'Accept': 'application/vnd.github+json'})
    with urllib.request.urlopen(request, timeout=30) as response:
        actual = json.load(response)
    return (actual.get('id') == artifact_id and actual.get('digest') == archive['digest']
            and actual.get('expired') is False
            and instant(actual['expires_at']) > dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=4)
            and actual.get('workflow_run', {}).get('id') == archive.get('runId')
            and actual.get('name') == f"mid-ruc-data-{archive.get('runId')}-{archive.get('attempt')}")


if __name__ == '__main__':
    main()
