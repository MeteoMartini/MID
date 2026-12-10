#!/usr/bin/env python3
"""Read-only migration diagnostic, not release authorization. Python 3.11+.
Compare the approved Git merge tree with the legacy ZIP-only child commit.
Run in a repository with both exact commits available. No checkout or extraction.
"""
import argparse
import hashlib
import io
import json
from pathlib import PurePosixPath
import re
import stat
import subprocess
import sys
import zipfile

ZIP = 'MID-professional-replacement.zip'
EXCLUDED_ROOTS = {'.github', '.git', 'node_modules', 'dist'}
REQUIRED = {'package.json', 'package-lock.json', 'MID_BASELINE.json', 'MID_SOURCE_OF_TRUTH.md'}
PREFIXES = ('src/', 'worker/', 'public/', 'ios/')
SHA = re.compile(r'[0-9a-f]{40}\Z')

class Rejected(Exception):
    pass

def require(condition, reason):
    if not condition:
        raise Rejected(reason)

def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), '--no-replace-objects', *args], stderr=subprocess.PIPE)

def safe_path(name):
    p = PurePosixPath(name)
    require(bool(name) and not p.is_absolute() and '\\' not in name and not any(ord(c) < 32 or ord(c) == 127 for c in name), 'unsafe path')
    require(all(x not in ('', '.', '..', '.git') for x in name.split('/')), 'unsafe path segment')
    return p

def tree(repo, commit):
    require(isinstance(commit, str) and SHA.fullmatch(commit), 'exact 40-hex commit required')
    require(git(repo, 'cat-file', '-t', commit).strip() == b'commit', 'not a commit')
    entries = {}
    for record in git(repo, 'ls-tree', '-r', '-z', commit).split(b'\0'):
        if not record:
            continue
        header, raw = record.split(b'\t', 1)
        mode, kind, oid = header.decode('ascii').split(' ')
        name = raw.decode('utf-8', 'strict')
        safe_path(name)
        require(name not in entries, 'duplicate Git path')
        require(mode in ('100644', '100755') and kind == 'blob' and SHA.fullmatch(oid), 'unsupported Git entry: ' + name)
        entries[name] = (mode, oid)
    return entries

def digest(data):
    return hashlib.sha256(data).hexdigest()

def compare(repo, merge, package):
    source = tree(repo, merge)
    packaged = tree(repo, package)
    require(git(repo, 'rev-list', '--parents', '-n', '1', package).decode().split() == [package, merge], 'package is not the sole child of the merge')
    changes = {p for p in source.keys() | packaged.keys() if source.get(p) != packaged.get(p)}
    require(changes == {ZIP} and ZIP in packaged, 'package commit is not ZIP-only')
    expected = {p: v for p, v in source.items() if p.split('/')[0] not in EXCLUDED_ROOTS and p.split('/')[-1] != ZIP}
    # Detect exclusions that would silently change the direct-source projection.
    unexpected_exclusions = sorted(p for p in source if p not in expected and p != ZIP and p.split('/')[0] != '.github')
    require(not unexpected_exclusions, 'tracked paths excluded by legacy transport: ' + ', '.join(unexpected_exclusions[:10]))
    require(REQUIRED <= expected.keys() and all(any(p.startswith(prefix) for p in expected) for prefix in PREFIXES), 'missing required source inventory')
    # Reject nested names not supported by the present snapshot restore contract.
    require(not any('node_modules' in p.split('/') for p in source), 'nested node_modules is incompatible with snapshot restore')
    blob = git(repo, 'cat-file', 'blob', packaged[ZIP][1])
    seen = set()
    modes = []
    manifest = []
    with zipfile.ZipFile(io.BytesIO(blob)) as archive:
        for entry in archive.infolist():
            name = entry.filename
            require(entry.orig_filename == name, 'ambiguous archive filename')
            safe_path(name)
            require(name not in seen and name in expected and not entry.is_dir(), 'unexpected or duplicate archive path: ' + name)
            seen.add(name)
            mode, oid = expected[name]
            archive_mode = entry.external_attr >> 16
            require(stat.S_IFMT(archive_mode) == stat.S_IFREG, 'unsupported archive entry type: ' + name)
            source_bytes = git(repo, 'cat-file', 'blob', oid)
            require(entry.file_size == len(source_bytes), 'size mismatch: ' + name)
            with archive.open(entry) as stream:
                require(stream.read(len(source_bytes) + 1) == source_bytes, 'content mismatch: ' + name)
            executable = bool(archive_mode & 0o111)
            if executable != (mode == '100755'):
                modes.append(name)
            manifest.append({'path': name, 'gitMode': mode, 'gitBlob': oid, 'sha256': digest(source_bytes)})
    require(seen == expected.keys(), 'missing archive paths: ' + ', '.join(sorted(expected.keys() - seen)[:10]))
    require(not modes, 'archive executable-mode mismatch: ' + ', '.join(modes[:10]))
    manifest.sort(key=lambda e: e['path'])
    return {'schema': 1, 'diagnosticOnly': True, 'releaseAuthorized': False,
            'mergeSha': merge, 'packageSha': package, 'mergeTree': git(repo, 'rev-parse', merge + '^{tree}').decode().strip(),
            'archiveSha256': digest(blob), 'contentParity': True, 'archiveExecutableModeParity': True,
            'archivePaths': len(manifest), 'protectedWorkflowPaths': sum(p.startswith('.github/') for p in source),
            'manifestSha256': digest(json.dumps(manifest, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()),
            'limitations': ['Archive metadata is not installed filesystem mode; no extraction performed.', 'No Source gate, signatures, live refs, build or deployment checked.']}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', default='.')
    parser.add_argument('--merge', required=True)
    parser.add_argument('--package', required=True)
    args = parser.parse_args()
    try:
        print(json.dumps(compare(args.repo, args.merge, args.package), indent=2, ensure_ascii=False))
    except (Rejected, subprocess.CalledProcessError, UnicodeError, ValueError, OSError, zipfile.BadZipFile, RuntimeError) as exc:
        print(json.dumps({'diagnosticOnly': True, 'releaseAuthorized': False, 'contentParity': None, 'status': 'REJECTED', 'error': str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1
    return 0

if __name__ == '__main__':
    sys.exit(main())
