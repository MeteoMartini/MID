#!/usr/bin/env python3
"""Git-tree-v2 source preparation and legacy equivalence, diagnostic only.
Writes only a caller-created, empty scratch directory; never a Git checkout.
No build, ref mutation, signature, deployment or release authority.
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile

from git_tree_zip_parity import (CHUNK, MAX_FILE, MAX_TOTAL, PREFIXES, REQUIRED, ZIP,
                                 Rejected, compare, digest, git, require, safe_path, tree)


def projection(repo, commit):
    entries = tree(repo, commit)
    selected = {}
    for name, value in entries.items():
        parts = name.split('/')
        require('node_modules' not in parts, 'tracked node_modules prohibited')
        require(parts[-1] != ZIP or name == ZIP, 'nested transport ZIP prohibited')
        if name == ZIP or parts[0] == 'dist':
            continue
        selected[name] = value
    require(REQUIRED <= selected.keys() and all(any(p.startswith(x) for p in selected) for x in PREFIXES), 'missing required source inventory')
    return selected


def source_identity(repo, commit):
    selected = projection(repo, commit)
    manifest = [{'path': name, 'gitMode': mode, 'gitBlob': oid}
                for name, (mode, oid) in sorted(selected.items())]
    return {'schema': 'mid.release-source-identity.v2', 'transport': 'git-tree-v2',
            'sourceCommitSha': commit, 'sourceTreeSha': git(repo, 'rev-parse', commit + '^{tree}').decode().strip(),
            'projection': 'mid.prebuild-source.v1', 'sourcePaths': len(manifest),
            'sourceInventorySha256': digest(json.dumps(manifest, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()),
            'releaseAuthorized': False}


def materialize(repo, commit, dest):
    dest = Path(dest)
    require(dest.is_dir() and not dest.is_symlink() and not any(dest.iterdir()), 'destination must be an empty scratch directory')
    repo_root = Path(git(repo, 'rev-parse', '--show-toplevel').decode().strip()).resolve()
    require(not dest.resolve().is_relative_to(repo_root), 'destination inside Git checkout prohibited')
    entries = projection(repo, commit)
    total = 0
    # No git checkout filters or archive export-ignore can change raw source bytes.
    with subprocess.Popen(['git', '-C', str(repo), '--no-replace-objects', 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE) as batch:
        try:
            for name, (mode, oid) in sorted(entries.items()):
                batch.stdin.write((oid + '\n').encode('ascii')); batch.stdin.flush()
                header = batch.stdout.readline(256).decode('ascii').strip().split()
                require(len(header) == 3 and header[:2] == [oid, 'blob'] and header[2].isdigit(), 'Git object missing: ' + name)
                remaining = int(header[2]); total += remaining
                require(remaining <= MAX_FILE and total <= MAX_TOTAL, 'source expansion limit')
                # Independently bind the bytes to the declared SHA-1 Git blob.
                h = hashlib.sha1(('blob ' + str(remaining) + '\0').encode('ascii'), usedforsecurity=False)
                target = dest.joinpath(*safe_path(name).parts)
                target.parent.mkdir(parents=True, exist_ok=True)
                with target.open('xb') as out:
                    while remaining:
                        chunk = batch.stdout.read(min(CHUNK, remaining))
                        require(bool(chunk), 'short Git blob: ' + name)
                        remaining -= len(chunk); h.update(chunk); out.write(chunk)
                require(batch.stdout.read(1) == b'\n' and h.hexdigest() == oid, 'Git blob identity mismatch: ' + name)
                target.chmod(0o755 if mode == '100755' else 0o644)
            batch.stdin.close(); require(batch.wait() == 0, 'Git batch failure')
        finally:
            if batch.poll() is None:
                batch.kill(); batch.wait()
    return {**source_identity(repo, commit), 'materializedBytes': total}


def inventory(root):
    result = {}
    for p in sorted(Path(root).rglob('*')):
        mode = p.lstat().st_mode
        require(not stat.S_ISLNK(mode) and (stat.S_ISDIR(mode) or stat.S_ISREG(mode)), 'unsupported prepared entry')
        if stat.S_ISREG(mode):
            with p.open('rb') as f:
                h = hashlib.file_digest(f, 'sha256').hexdigest()
            result[p.relative_to(root).as_posix()] = (h, bool(mode & 0o111))
    return result


def compare_prepared(repo, merge, package):
    archive_report = compare(repo, merge, package)  # checks ZIP-only parent, complete bytes, paths, modes and bounds
    with tempfile.TemporaryDirectory(prefix='mid-git-native-shadow-') as tmp:
        root = Path(tmp); direct = root / 'direct'; legacy = root / 'legacy'
        direct.mkdir(); legacy.mkdir()
        identity = materialize(repo, merge, direct)
        # Read the already validated immutable ZIP blob, not a mutable checkout file.
        archive = root / 'legacy.zip'
        oid = tree(repo, package)[ZIP][1]
        with archive.open('xb') as f:
            subprocess.run(['git', '-C', str(repo), '--no-replace-objects', 'cat-file', 'blob', oid], stdout=f, check=True)
        with archive.open('rb') as f:
            require(hashlib.file_digest(f, 'sha256').hexdigest() == archive_report['archiveSha256'], 'archive changed after validation')
        with zipfile.ZipFile(archive) as z:
            z.extractall(legacy)
        # Existing installer preserves .github from the ZIP-only child checkout.
        # Parent proof ensures these bytes/modes match the merge tree.
        if (direct / '.github').is_dir():
            shutil.copytree(direct / '.github', legacy / '.github', copy_function=shutil.copy2)
        a, b = inventory(direct), inventory(legacy)
        require(a.keys() == b.keys(), 'effective prepared inventory mismatch')
        content = [p for p in a if a[p][0] != b[p][0]]
        modes = [p for p in a if a[p][1] != b[p][1]]
        require(not content, 'effective prepared content mismatch: ' + ', '.join(content[:10]))
        require(not modes, 'effective executable-mode mismatch: ' + ', '.join(modes[:10]))
        return {'schema': 'mid.git-native-shadow-result.v2', 'diagnosticOnly': True,
                'releaseAuthorized': False, 'reuseAuthorized': False, 'signatureVerified': False,
                'sourceIdentity': identity, 'legacyPackageSha': package,
                'legacyArchive': archive_report, 'effectivePreparedParity': True,
                'effectivePaths': len(a), 'limitations': ['Models clean Linux extractall + preserved .github; not the real installer rsync or build.', 'No attestations, gates, deploy or release authority.']}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--repo', default='.')
    p.add_argument('--merge', required=True)
    p.add_argument('--package', required=True)
    args = p.parse_args()
    try:
        print(json.dumps(compare_prepared(args.repo, args.merge, args.package), ensure_ascii=False, indent=2))
    except (Rejected, subprocess.CalledProcessError, UnicodeError, ValueError, OSError, zipfile.BadZipFile, RuntimeError) as exc:
        print(json.dumps({'diagnosticOnly': True, 'releaseAuthorized': False, 'reuseAuthorized': False, 'effectivePreparedParity': None, 'error': str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
