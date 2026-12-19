"""Offline audit of the actual public .598 Installer artifact downloads.
Diagnostic only: no network, extraction, application build, signature or release authority.
Pins are independently observed GitHub run/attempt/artifact metadata, not fixtures.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import stat
import subprocess
import tarfile
import zipfile

CONTEXT = {'repo': 'MeteoMartini/MID', 'repoId': 1305110795, 'runId': 48476287390,
           'attempt': 1, 'packageSha': '29cc01b4b5f0267d4f629c48b62aa5dd7e19b0ec'}
VERSION = '0.9.85.598'
PINS = {
    'inputs': (16368112444, 800, '4b1653df3ace246c330afe71064a8e8e5a5a67294c763b713b5828287a7791cf'),
    'build': (16367323320, 9313, '79102d4ac3000e58d9664b7c2d362b3c4d45d94283dd6033be8d67bdd8dab8ff'),
    'payload': (16368925155, 7119132, 'dc6e2d3cd2fc0b506619722cbd90d71e485a56cf5dcd35ebc7621e4b414cbc26'),
    'snapshot': (16368042053, 41171720, 'eb7dfe01dac5b6291beb0c9ae3e7ddd5c0a11adfb3beed532086a8aa0a35c035'),
    'signed': (16367358080, 10034, 'e16325cbecc60008e92ec8badc80d34141ded8fa47c3b9672561e47997cdb7a3'),
    'receipt': (16368049259, 519, 'f8315ea3928bfffe15cdf0b7ccb1cba450452a853612f87b7d07b5acc84bf480'),
}
SHADOW = {'environmentSha': '9e6de09b51ab3d1a604c10e3540572f76efd3225224b7df20d03c86d61b61e8a',
          'assetsSha256': '3a8616023c5821286918d00a940595ba57ff077ef7345b9a042f8eda46764105',
          'preparedTreeSha256': '2412e65e97ee7478d388cfc1c7f37a52e7df1daa3464228bbbbf7bca3e7fa98c',
          'preparedLockSha': '72745dff8dcb2990b60cb5f93d487f8398cb8642c333df46d40d1aca11e2aa24',
          'sourceInventorySha256': '5b07a2296cdb451cc103b6414370b2e972133c5728fa71da5be65a4affb3795b'}


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def validate_manifest(manifest):
    # Invoke the unchanged canonical validator, not a second weaker schema.
    helper = Path(__file__).resolve().parents[1] / 'build-parity.mjs'
    code = "import {readFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';const {validateManifest}=await import(pathToFileURL(process.argv[2]));validateManifest(JSON.parse(readFileSync(0,'utf8')));"
    try:
        result = subprocess.run(['node', '--input-type=module', '-e', code, 'historical-manifest-validation', str(helper)],
                                input=json.dumps(manifest, ensure_ascii=False).encode(),
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15)
    except (OSError, subprocess.TimeoutExpired):
        raise ValueError('canonical build manifest validator unavailable') from None
    require(result.returncode == 0, 'invalid canonical build manifest')


def unique(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, 'duplicate JSON key')
        result[key] = value
    return result


def parse(data):
    return json.loads(data.decode('utf-8'), object_pairs_hook=unique,
                      parse_constant=lambda _: require(False, 'nonfinite JSON value'))


def safe(name):
    return (isinstance(name, str) and 0 < len(name) < 1024 and '\\' not in name
            and all(ord(c) >= 32 and ord(c) != 127 for c in name)
            and all(p not in ('', '.', '..', '.git', 'node_modules') for p in name.split('/'))
            and not PurePosixPath(name).is_absolute())


def checked_zip(raw, names, max_total):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        infos = z.infolist()
        require(len(infos) == len(names) <= 5000 and {i.filename for i in infos} == set(names), 'ZIP inventory')
        require(sum(i.file_size for i in infos) <= max_total, 'ZIP expansion budget')
        result = {}
        for i in infos:
            require(safe(i.filename) and i.filename == i.orig_filename and i.filename not in result
                    and not i.is_dir() and not (i.flag_bits & 1)
                    and stat.S_IFMT(i.external_attr >> 16) in (0, stat.S_IFREG)
                    and i.compress_type in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED), 'ZIP unsafe entry')
            b = z.read(i)
            require(len(b) == i.file_size, 'ZIP size')
            result[i.filename] = b
        return result


def verify_payload(raw, manifest):
    rows = manifest['files']
    by_path = {r['path']: r for r in rows}
    require(len(rows) == len(by_path) == 151, 'payload manifest inventory')
    files = checked_zip(raw, by_path, 33554432)
    for name, row in by_path.items():
        require(set(row) == {'path', 'bytes', 'sha256'} and type(row['bytes']) is int
                and row['bytes'] == len(files[name]) and row['sha256'] == sha(files[name]), 'payload bytes')
    identity = parse(files['mid-build-identity.json'])
    require(identity == manifest['identity'] and identity['sourceGitSha'] == CONTEXT['packageSha']
            and identity['version'] == VERSION and identity['assetCount'] == len(rows) - 1
            and parse(files['version.json']) == {'version': VERSION}, 'payload identity')
    payload = sorted(p for p in files if p != 'mid-build-identity.json')
    fingerprint = sha(''.join(p + '\0' + sha(files[p]) + '\n' for p in payload).encode())
    require(identity['assetsSha256'] == fingerprint, 'payload fingerprint')
    return {p: sha(b) for p, b in files.items()}, sum(map(len, files.values())), fingerprint


def verify_snapshot(raw, payload_hashes):
    outer = checked_zip(raw, {'manifest.json', 'release.tar.gz'}, 50000000)
    m = parse(outer['manifest.json'])
    require(set(m) == {'schema', 'event', 'archiveSha256', 'files'} and m['schema'] == 1
            and m['event'] == CONTEXT['packageSha'] and m['archiveSha256'] == sha(outer['release.tar.gz']), 'snapshot identity')
    expected = m['files']
    require(len(expected) == 4607 and all(safe(p) for p in expected), 'snapshot inventory')
    seen, dirs, total = set(), set(), 0
    with tarfile.open(fileobj=io.BytesIO(outer['release.tar.gz']), mode='r:gz') as t:
        for i in t:
            name = i.name.removeprefix('./')
            if i.isdir() and name == '.':
                require(name not in dirs, 'duplicate root'); dirs.add(name); continue
            require(safe(name) and name not in seen and name not in dirs and len(seen) + len(dirs) < 6000, 'TAR unsafe path')
            if i.isdir():
                require(name not in expected, 'TAR file/directory collision'); dirs.add(name); continue
            require(i.isfile() and name in expected and 0 <= i.size <= 100000000, 'TAR unexpected entry')
            total += i.size
            require(total <= 150000000, 'TAR expansion budget')
            f = t.extractfile(i)
            require(f is not None, 'TAR missing bytes')
            data = f.read(i.size + 1)
            require(len(data) == i.size and sha(data) == expected[name], 'TAR content mismatch')
            seen.add(name)
    require(seen == set(expected), 'TAR missing file')
    dist = {p[5:]: h for p, h in expected.items() if p.startswith('dist/')}
    ios = {p[len('ios/App/App/public/'):]: h for p, h in expected.items() if p.startswith('ios/App/App/public/')}
    require(dist == payload_hashes and set(ios) - set(dist) == {'cordova.js', 'cordova_plugins.js'}
            and all(ios.get(p) == h for p, h in dist.items()), 'snapshot/web/iOS parity')
    excluded = {'artifacts/dependency-audit.json', 'ios/App/App/capacitor.config.json', 'ios/App/App/config.xml'}
    source_count = sum(not p.startswith(('dist/', 'ios/App/App/public/')) and p not in excluded for p in expected)
    return {'snapshotFiles': len(seen), 'snapshotBytes': total, 'snapshotManifestSha256': sha(outer['manifest.json']),
            'snapshotArchiveSha256': m['archiveSha256'], 'sourceFiles': source_count, 'iosWebFiles': len(ios)}


def audit(directory):
    raw = {}
    for role, (artifact_id, size, digest) in PINS.items():
        p = Path(directory) / f'mid-598-{artifact_id}.zip'
        require(p.is_file() and not p.is_symlink() and p.stat().st_size == size, 'artifact size/path: ' + role)
        raw[role] = p.read_bytes()
        require(len(raw[role]) == size and sha(raw[role]) == digest, 'artifact digest: ' + role)
    capture = parse(checked_zip(raw['inputs'], {'inputs.json'}, 2097152)['inputs.json'])
    manifest = parse(checked_zip(raw['build'], {'build.json'}, 2097152)['build.json'])
    validate_manifest(manifest)
    subject = parse(checked_zip(raw['signed'], {'subject.json'}, 2097152)['subject.json'])
    require(capture['schema'] == 'mid.installer-build-inputs.v1' and subject['schema'] == 'mid.installer-build-evidence.v1'
            and manifest['schema'] == 'mid.build-parity.v1' and capture['context'] == subject['context'] == CONTEXT
            and capture['releaseAuthorized'] is capture['reuseAuthorized'] is manifest['releaseAuthorized'] is subject['releaseAuthorized'] is subject['testResultsReused'] is False
            and subject['manifest'] == manifest and subject['scope'] == 'same-installer-run-attempt-web-build-only', 'historical subject/capture context')
    prep = capture['record']['preparation']
    original = capture['record']['original']
    require(original['sourceSha'] == CONTEXT['packageSha'] and prep['version'] == VERSION
            and manifest['inputs'] == {**original, 'preparedVersion': VERSION, 'preparedLockSha': prep['lockSha'], 'preparedTreeSha256': prep['treeSha256']}, 'capture/manifest inputs')
    for role in ('inputs', 'build', 'payload', 'snapshot'):
        aid, size, digest = PINS[role]
        a = subject['observation']['artifacts'][role]
        require(a['id'] == aid and a['size'] == size and a['digest'] == 'sha256:' + digest, 'subject artifact binding')
    receipt_name = 'mid-installer-receipt-48476095814-1.json'
    receipt_bytes = checked_zip(raw['receipt'], {receipt_name}, 8192)[receipt_name]
    receipt = parse(receipt_bytes)
    require(receipt == {'schema': 'mid.installer-dispatch-receipt.v1',
                        'state': 'POST_RECEIPT_VALIDATED_READBACK_PENDING', 'runId': CONTEXT['runId'],
                        'packageSha': CONTEXT['packageSha'],
                        'claimRef': 'refs/tags/mid-cd-claims/installer-dispatch/c8c02973ba082255485e181ad931aae7043297b6f455f5cdda56eacfb89488ab',
                        'claimCommitSha': 'f481c820a4344f5759bfb5ce020e4951b7992422',
                        'sourceRunId': 48474812275, 'publisherRunId': 48476095814,
                        'publisherAttempt': 1, 'releaseAuthorized': False}
            and receipt['releaseAuthorized'] is False, 'historical receipt identity')
    payload, payload_bytes, assets = verify_payload(raw['payload'], manifest)
    snapshot = verify_snapshot(raw['snapshot'], payload)
    require(subject['sourceInventory'] == {'sourceInventorySha256': prep['sourceInventorySha256'], 'sourceInventoryFiles': prep['sourceInventoryFiles']}
            and snapshot['sourceFiles'] == prep['sourceInventoryFiles'], 'source inventory binding')
    require(prep['treeSha256'] == SHADOW['preparedTreeSha256'] and prep['lockSha'] == SHADOW['preparedLockSha']
            and prep['sourceInventorySha256'] == SHADOW['sourceInventorySha256'], 'historical/shadow preparation mismatch')
    return {'schema': 'mid.historical-artifact-audit.v1', 'diagnosticOnly': True, 'releaseAuthorized': False,
            'reuseAuthorized': False, 'signatureVerified': False, 'context': CONTEXT, 'artifactsVerified': len(PINS),
            'receiptSha256': sha(receipt_bytes), 'receiptState': receipt['state'],
            'payloadFiles': len(payload), 'payloadBytes': payload_bytes, 'assetsSha256': assets, **snapshot,
            'preparedSourceMatchesShadow': True, 'environmentMatchesShadow': original['environmentSha'] == SHADOW['environmentSha'],
            'assetsMatchShadow': assets == SHADOW['assetsSha256'], 'productionEnvironmentSha': original['environmentSha'],
            'limitations': ['Historical download and content audit only; source inventory digest matched as recorded, not independently recomputed.',
                            'Subject bytes verified, not signature or freshness; no new native upload/download or production-profile Git-native build.']}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory')
    print(json.dumps(audit(parser.parse_args().directory), indent=2))
