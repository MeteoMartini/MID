#!/usr/bin/env python3
"""Retain fresh Fast data from the authenticated active Pages deployment."""

import argparse
from datetime import datetime, timedelta, timezone
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile
from urllib.parse import urlsplit
from uuid import uuid4
from zipfile import ZipFile

from prepare_fast_pages_delivery import carry_fresh_fast_archive
from ruc_fast_pages_preserve import preserve_fast_pages
from resolve_fast_pages_base import gh_api, resolve_installer_pages
from ruc_fast_pointer_staging import sha_file, strict_budget

# ZIP/TAR envelope bytes include metadata; the existing 900 MB Pages budget
# is separately enforced on extracted regular-file bytes.
ARCHIVE_ENVELOPE_MAX_BYTES = 1_073_741_824


def valid_archive_envelope(size):
    if type(size) is not int or size <= 0 or size >= ARCHIVE_ENVELOPE_MAX_BYTES:
        raise ValueError('Pages transport archive envelope exceeds its safety limit')
    return size


def download_pages(identity, scratch):
    archive = scratch / 'pages.zip'
    with archive.open('xb') as output:
        subprocess.run([
            'gh', 'api', '--method', 'GET',
            f"repos/MeteoMartini/MID/actions/artifacts/{identity['artifact_id']}/zip",
        ], check=True, stdout=output, timeout=180)
    valid_archive_envelope(archive.stat().st_size)
    if 'sha256:' + sha_file(archive) != identity['artifact_digest']:
        raise ValueError('active Pages archive changed in transit')
    with ZipFile(archive) as zipped:
        entries = zipped.infolist()
        if len(entries) != 1 or entries[0].filename != 'artifact.tar':
            raise ValueError('active Pages zip has an unexpected layout')
        valid_archive_envelope(entries[0].file_size)
        tar = scratch / 'artifact.tar'
        with zipped.open(entries[0]) as source, tar.open('xb') as dest:
            shutil.copyfileobj(source, dest)
    return tar


PUBLIC_MAX_BYTES = 8 * 1024 * 1024
WEB_PUBLIC_FILES = ('mid-build-identity.json', 'version.json', 'index.html')
REQUIRED_PUBLIC_FILES = WEB_PUBLIC_FILES + ('ruc/latest.json',)
OPTIONAL_PUBLIC_FILES = ('ruc/fast/paged-shadow.json', 'ruc/fast/publisher-proof.v2.json')


def public_pages_match(archive, scratch, *, independent_app=False):
    if independent_app and independent_authority() is None:
        raise ValueError('independent app proof requires qualified data authority')
    configured = os.environ.get('MID_RUC_PAGES_BASE_URL') or 'https://www.midwx.app/ruc/'
    base = urlsplit(configured)
    if (base.scheme != 'https' or not base.hostname or base.username or base.password
            or base.query or base.fragment or base.path not in ('/ruc/', '/ruc')):
        raise ValueError('invalid configured RUC Pages base URL')
    origin = f'https://{base.netloc}'
    required = WEB_PUBLIC_FILES if independent_app else REQUIRED_PUBLIC_FILES
    paths = required if independent_app else required + OPTIONAL_PUBLIC_FILES
    expected = {}
    archive_bytes = 0
    with tarfile.open(archive, mode='r:') as tar:
        for member in tar:
            archive_bytes += member.size
            strict_budget(archive_bytes, 0)
            name = member.name.removeprefix('./')
            if independent_app and (name == 'ruc' or name.startswith('ruc/')):
                raise ValueError('independent application must not carry a RUC namespace')
            if name not in paths:
                continue
            if name in expected or not member.isfile() or member.size > PUBLIC_MAX_BYTES:
                raise ValueError('invalid public proof member in Pages archive')
            with tar.extractfile(member) as stream:
                expected[name] = stream.read()
    if any(name not in expected for name in required):
        raise ValueError('public proof files missing from Pages archive')

    body = scratch / 'public-body'
    for name in paths:
        response = subprocess.run([
            'curl', '--silent', '--show-error', '--max-time', '10',
            '--retry', '2', '--retry-max-time', '13',
            '--proto', '=https', '--max-filesize', str(PUBLIC_MAX_BYTES),
            '--header', 'Cache-Control: no-cache', '--output', str(body),
            '--write-out', '%{http_code}', f'{origin}/{name}?mid-pages-proof={uuid4().hex}',
        ], check=True, capture_output=True, text=True, timeout=25)
        expected_status = '200' if name in expected else '404'
        status = response.stdout
        if status != expected_status:
            safe_status = status if len(status) == 3 and status.isascii() and status.isdecimal() else 'invalid'
            print(f'Pages proof HTTP {safe_status} for {name}; expected {expected_status}', flush=True)
            return False
        if name in expected and body.read_bytes() != expected[name]:
            print(f'Pages proof content mismatch for {name}', flush=True)
            return False
    return True


def verify_historical_pages(identity, *, independent_app=False):
    """Authenticate original archive bytes and the public Pages proof files."""
    with tempfile.TemporaryDirectory(prefix='.mid-pages-proof-') as directory:
        proof_dir = Path(directory)
        return public_pages_match(download_pages(identity, proof_dir), proof_dir,
                                  independent_app=independent_app)


def active_pages(release, scratch=None):
    stable = gh_api('git/ref/heads/mid-stable')['object']['sha']
    independent_app = independent_authority() is not None

    def check_inactive(identity):
        if scratch is not None:
            return public_pages_match(download_pages(identity, scratch), scratch,
                                      independent_app=independent_app)
        return verify_historical_pages(identity, independent_app=independent_app)

    return resolve_installer_pages(
        stable, pending_release=release, environment=os.environ, verify_inactive=check_inactive,
    )


def independent_authority():
    path = Path(__file__).resolve().parents[2]/'contracts/ruc-data-publisher.json'
    if path.is_symlink():
        raise ValueError('independent Installer authority symlink')
    if not path.exists():raise ValueError('missing versioned data publisher authority')
    value = json.loads(path.read_bytes())
    if (value.get('repository') != 'MeteoMartini/MID-Data'
            or not re.fullmatch('[a-f0-9]{40}', value.get('publisherSha', ''))
            or type(value.get('activationQualified')) is not bool):
        raise ValueError('independent Installer authority malformed')
    signer = value.get('publisherAuthoritySignerSha')
    if signer is not None and (not isinstance(signer, str) or not re.fullmatch('[a-f0-9]{40}', signer)):
        raise ValueError('independent publisher authority signer malformed')
    profiles = value.get('publisherProfiles')
    if profiles is not None and (not isinstance(profiles, list) or not 1 <= len(profiles) <= 4
                                or any(not isinstance(p, str) or not re.fullmatch('[a-f0-9]{64}', p) for p in profiles)
                                or len(set(profiles)) != len(profiles)):
        raise ValueError('independent publisher profiles malformed')
    if value['activationQualified']:
        import hashlib
        workflow=(path.parents[1]/'ci/github/workflows/install-mid.yml').read_bytes()
        blob=hashlib.sha1(b'blob '+str(len(workflow)).encode()+b'\0'+workflow).hexdigest()
        if blob not in ('a241273f6ec08b3d69c0efcc4c74813ed4f87379', 'af9cd95a2f5129c87533405a05ff2f97777abeb6', '6f77e77abc21cdae52cba4e5836bb6e524c80a02', '7850a4e01dbdaf71fb20a779fa582e068285763b', '5becf12e420556d2713c3d922cdbf2caedebe5a8'):raise ValueError('independent cutover Installer profile not promoted')
    return value if value['activationQualified'] else None


def independent_admission(release, dist, authority):
    if (not re.fullmatch('[a-f0-9]{40}', release)
            or subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip() != release):
        raise ValueError('independent Installer release identity')
    if (dist / 'ruc').exists() or (dist / 'ruc').is_symlink():
        raise ValueError('independent application must not carry a RUC namespace')
    from independent_endpoint import verify as verify_endpoint
    full = verify_endpoint()
    fast = json.loads(subprocess.check_output(
        ['node', 'tools/ruc/verify_independent_fast.mjs'], text=True, timeout=90))
    admitted = (fast.get('fastAvailable') is True and fast.get('issuerVerified') is True
                and fast.get('nativePointVerified') is True)
    unavailable = (fast.get('fastAvailable') is False
                   and fast.get('reason') in ('expired', 'not-published')
                   and fast.get('issuerVerified') is False and fast.get('nativePointVerified') is False)
    # The independent Node verifier binds the original GitHub-signed SHA to
    # the exact approved Git-tree profile before returning this admission.
    # No self-declared profile or target SHA can replace that verifier.
    profile = fast.get('publisherProfileSha256')
    previous = authority.get('previousFast')
    retained = (admitted and isinstance(previous, dict)
                and fast.get('targetPublisherSha') == authority['publisherSha']
                and all(previous.get(key) == fast.get(key) for key in
                        ('publisherSha', 'decoderSha', 'manifestSha256', 'run', 'runId', 'runAttempt')))
    signed_authority = fast.get('publisherAuthority')
    signer = authority.get('publisherAuthoritySignerSha')
    signed = (admitted and isinstance(signer, str) and re.fullmatch('[a-f0-9]{40}', signer)
              and isinstance(signed_authority, dict) and signed_authority.get('signerSha') == signer
              and fast.get('targetPublisherSha') == authority['publisherSha']
              and isinstance(fast.get('publisherSha'), str) and re.fullmatch('[a-f0-9]{40}', fast['publisherSha'])
              and signed_authority.get('publisherSha') == fast.get('publisherSha')
              and isinstance(signed_authority.get('treeSha'), str) and re.fullmatch('[a-f0-9]{40}', signed_authority['treeSha'])
              and signed_authority.get('profileSha256') == profile
              and isinstance(profile, str) and re.fullmatch('[a-f0-9]{64}', profile)
              and all(isinstance(signed_authority.get(k), int) and not isinstance(signed_authority.get(k), bool) and signed_authority[k]>0 for k in ('runId','runAttempt','ownerCommentId'))
              and signed_authority.get('runId') == fast.get('runId') and signed_authority.get('runAttempt') == fast.get('runAttempt'))
    accepted_publisher = (fast.get('publisherSha') == authority['publisherSha'] or retained or signed or
                          (admitted and isinstance(profile, str)
                           and re.fullmatch('[a-f0-9]{64}', profile)
                           and profile in authority.get('publisherProfiles', [])
                           and fast.get('targetPublisherSha') == authority['publisherSha']
                           and re.fullmatch('[a-f0-9]{40}', fast.get('publisherSha', ''))))
    if (fast.get('schema') != 'mid.independent-fast-installer-admission.v1'
            or not accepted_publisher
            or not (admitted or unavailable) or fast.get('appDataBytes') != 0):
        raise ValueError('independent Fast Installer admission missing')
    return {'schema': 'mid.independent-fast-installer-proof.v1',
            'releaseSha': release, 'authority': authority, 'full': full, 'fast': fast}


def retain(release, dist, proof):
    authority = independent_authority()
    if authority is not None:
        proof.write_text(json.dumps(independent_admission(release, dist, authority)), encoding='utf-8')
        return
    with tempfile.TemporaryDirectory(prefix='.mid-installer-fast-', dir=dist.parent) as scratch:
        scratch = Path(scratch)
        identity = active_pages(release, scratch)
        tar = scratch / 'artifact.tar'
        if not tar.exists():
            tar = download_pages(identity, scratch)
        result = carry_fresh_fast_archive(tar, dist)
    if identity != active_pages(release):
        raise ValueError('active Pages changed during Fast restore')
    proof.write_text(json.dumps({'baseline': identity, 'retention': result}), encoding='utf-8')


def verify(release, dist, proof):
    document = json.loads(proof.read_text(encoding='utf-8'))
    authority = independent_authority()
    if authority is not None:
        if (document.get('schema') != 'mid.independent-fast-installer-proof.v1'
                or document.get('releaseSha') != release or document.get('authority') != authority):
            raise ValueError('independent Installer proof identity')
        # A newer admitted model does not invalidate this app artifact. Recheck
        # actual current endpoints/issuer/reader, never freeze a data run to it.
        independent_admission(release, dist, authority)
        return
    if document['baseline'] != active_pages(release):
        raise ValueError('active Pages deployment changed before Installer publish')
    retention = document['retention']
    file = dist / 'ruc/fast/paged-shadow.json'
    if not retention['carried'] and file.parent.exists():
        raise ValueError('unverified Fast namespace in Installer candidate')
    if retention['carried']:
        if sha_file(file) != retention['fastManifestSha256']:
            raise ValueError('Installer Fast manifest differs from retention proof')
        run = datetime.strptime(retention['run'], '%Y-%m-%dT%H:%M').replace(tzinfo=timezone.utc)
        clock = datetime.now(timezone.utc)
        if not timedelta(0) <= clock - run <= timedelta(hours=4):
            raise ValueError('carried Fast model run expired before Installer publish')
        # The original archive was SHA-verified at retention, but dist can be
        # modified afterwards. Revalidate every immutable Fast chunk immediately
        # before Pages upload, using the same strict preservation contract.
        with tempfile.TemporaryDirectory(prefix='.mid-installer-fast-verify-', dir=dist.parent) as scratch:
            preserve_fast_pages(dist, Path(scratch), retention['fastManifestSha256'], now=clock)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('retain', 'verify'))
    parser.add_argument('--release-sha', required=True)
    parser.add_argument('--dist', required=True, type=Path)
    parser.add_argument('--proof', required=True, type=Path)
    args = parser.parse_args()
    (retain if args.command == 'retain' else verify)(args.release_sha, args.dist, args.proof)


if __name__ == '__main__':
    main()
