"""Dormant independent D2 authority primitives.

No publisher, scheduler, signing request, or fallback to a mutable source.
The caller must supply a trusted, independently admitted Data run and the
immutable signer pin from a promoted contract. Existing MID attestations
continue to use d2_release_attestation, unchanged.
"""
from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
import subprocess
from typing import Callable

DATA = 'MeteoMartini/MID-Data'
DATA_ID = 1495237160
MID = 'MeteoMartini/MID'
CALLER = '.github/workflows/mid-d2-data-approval.yml'
SIGNER = MID + '/.github/workflows/mid-d2-data-authority.yml'
PREDICATE = 'https://slsa.dev/provenance/v1'
SHA = re.compile(r'[a-f0-9]{40}')


def sha(value):
    return isinstance(value, str) and SHA.fullmatch(value) is not None and value != '0'*40


def positive(value):
    return type(value) is int and value > 0


@dataclass(frozen=True)
class ScienceSource:
    commit: str
    tree: str

    def __post_init__(self):
        if not sha(self.commit) or not sha(self.tree):
            raise ValueError('invalid protected science source identity')


def pin_science(get: Callable) -> ScienceSource:
    """Start from actual protected promoted Stable; never read mutable Main."""
    ref = get(f'repos/{MID}/branches/mid-stable')
    head = ref.get('commit', {}).get('sha')
    if ref.get('name') != 'mid-stable' or ref.get('protected') is not True or not sha(head):
        raise ValueError('protected science Stable unavailable')
    commit = get(f'repos/{MID}/git/commits/{head}')
    if commit.get('sha') != head:
        raise ValueError('protected science commit changed')
    return ScienceSource(head, commit.get('tree', {}).get('sha'))


def preserve_science(get: Callable, original: ScienceSource) -> ScienceSource:
    """Allow a normal forward Stable promotion, never rebind the science bytes.

    Original checkout must separately equal original.commit and original.tree.
    Reject rollback/non-linear drift and incomplete GitHub compare metadata.
    """
    live = pin_science(get)
    if live.commit == original.commit:
        if live.tree != original.tree:
            raise ValueError('science tree identity changed')
        return original
    compare = get(f'repos/{MID}/compare/{original.commit}...{live.commit}')
    if (compare.get('status') != 'ahead'
            or compare.get('merge_base_commit', {}).get('sha') != original.commit
            or compare.get('base_commit', {}).get('sha') != original.commit
            or not positive(compare.get('ahead_by')) or compare.get('behind_by') != 0):
        raise ValueError('science promotion is not a proven forward descendant')
    old = get(f'repos/{MID}/git/commits/{original.commit}')
    if old.get('sha') != original.commit or old.get('tree', {}).get('sha') != original.tree:
        raise ValueError('original science tree no longer verified')
    if pin_science(get) != live:
        raise ValueError('science Stable moved during readback')
    return original


@dataclass(frozen=True)
class CallerAuthority:
    """Immutable signer + Data caller identity before archive extraction.

    Science identity is deliberately not inferred from the current App Stable.
    It is read from the signed index only after the original archive is selected.
    """
    signer_sha: str
    data_sha: str
    run_id: int
    run_attempt: int

    def __post_init__(self):
        if (not sha(self.signer_sha) or not sha(self.data_sha)
                or not positive(self.run_id) or not positive(self.run_attempt)):
            raise ValueError('independent D2 caller identity missing')


@dataclass(frozen=True)
class Authority:
    # Construct only from the promoted signer contract and independently
    # admitted native Data source (repository/check/owner/immutable tree).
    signer_sha: str
    data_sha: str
    science: ScienceSource
    run_id: int
    run_attempt: int

    def __post_init__(self):
        if (not sha(self.signer_sha) or not sha(self.data_sha)
                or not isinstance(self.science, ScienceSource)
                or not positive(self.run_id) or not positive(self.run_attempt)):
            raise ValueError('independent D2 trusted context missing')


def validate_caller(run: dict, authority: Authority | CallerAuthority) -> None:
    own = lambda r: isinstance(r, dict) and r.get('id') == DATA_ID and r.get('full_name') == DATA
    if (run.get('id') != authority.run_id or run.get('run_attempt') != authority.run_attempt
            or run.get('head_sha') != authority.data_sha or run.get('head_branch') != 'main'
            or run.get('path', '').split('@')[0] != CALLER
            or run.get('event') not in ('schedule', 'workflow_dispatch')
            or not own(run.get('repository')) or not own(run.get('head_repository'))
            or run.get('status') != 'completed' or run.get('conclusion') != 'success'):
        raise ValueError('D2 Data signer caller/run identity not independently successful')



def resolve_data_d2_artifact(get: Callable, authority: Authority | CallerAuthority, workflow_id: int) -> dict:
    """Resolve the precise original signer artifact after successful completion.

    workflow_id comes from the independently read registered caller workflow.
    No run IDs from a data manifest, cross-repository calls, or newest-artifact
    shortcuts. This is a read-only metadata gate, not a byte/signature gate.
    """
    if not positive(workflow_id):
        raise ValueError('independent D2 registered workflow identity absent')
    prefix = f'repos/{DATA}/actions/runs/{authority.run_id}'
    run = get(prefix)
    validate_caller(run, authority)
    if run.get('workflow_id') != workflow_id:
        raise ValueError('independent D2 workflow registration mismatch')
    jobs = get(prefix + f'/attempts/{authority.run_attempt}/jobs?per_page=100')
    rows = jobs.get('jobs')
    if not isinstance(rows, list) or not rows or len(rows) >= 100 or jobs.get('total_count') != len(rows):
        raise ValueError('incomplete independent D2 jobs')
    # The future wrapper must use this exact display name. Native readback is
    # mandatory before enabling selection; no fuzzy match on a successful job.
    name = 'D2 authority / Independently pinned science and native D2 originals'
    sign = [j for j in rows if j.get('name') == name]
    if (len(sign) != 1 or sign[0].get('head_sha') != authority.data_sha
            or sign[0].get('run_id') != authority.run_id
            or sign[0].get('run_attempt') != authority.run_attempt
            or sign[0].get('status') != 'completed' or sign[0].get('conclusion') != 'success'):
        raise ValueError('independent D2 original signing job not verified')
    steps = sign[0].get('steps')
    if not isinstance(steps,list) or any(not isinstance(st,dict) for st in steps):
        raise ValueError('independent D2 original signing steps absent')
    checked = [st for st in steps if st.get('name') == 'Reverify exact independent signer, caller, run and subject before archival']
    if len(checked) != 1 or checked[0].get('conclusion') != 'success':
        raise ValueError('independent D2 original signing job not verified')
    artifacts = get(prefix + '/artifacts?per_page=100')
    rows = artifacts.get('artifacts')
    if not isinstance(rows, list) or len(rows) >= 100 or artifacts.get('total_count') != len(rows):
        raise ValueError('incomplete independent D2 artifact inventory')
    name = f'mid-d2-data-original-protected-attested-{authority.run_id}-{authority.run_attempt}'
    matches = [a for a in rows if a.get('name') == name]
    if len(matches) != 1:
        raise ValueError('independent D2 artifact absent or ambiguous')
    a = matches[0]
    linked = a.get('workflow_run', {})
    if (not positive(a.get('id')) or a.get('expired') is not False
            or not re.fullmatch(r'sha256:[a-f0-9]{64}', str(a.get('digest')))
            or linked.get('id') != authority.run_id or linked.get('head_sha') != authority.data_sha
            or not positive(a.get('size_in_bytes')) or a['size_in_bytes'] >= 400_000_000):
        raise ValueError('independent D2 artifact identity invalid')
    final = get(prefix)
    validate_caller(final, authority)
    if final.get('workflow_id') != workflow_id:
        raise ValueError('independent D2 original changed during resolution')
    result = {'artifactId':a['id'], 'artifactDigest':a['digest'], 'runId':authority.run_id,
              'runAttempt':authority.run_attempt, 'dataSha':authority.data_sha}
    if isinstance(authority, Authority):
        result['scienceSha'] = authority.science.commit
    return result


def index_binding(index: Path, authority: Authority) -> str:
    if index.is_symlink() or not index.is_file() or index.stat().st_size > 1024*1024:
        raise ValueError('independent D2 index missing, oversized or symlinked')
    raw = index.read_bytes()
    value = json.loads(raw)
    if not isinstance(value, dict):
        raise ValueError('independent D2 index is not an object')
    if (value.get('schema') != 'mid.icon-d2.native-fields.v2'
            or value.get('productionApproved') is not True
            or value.get('sourceApprovalCommitSha') != authority.science.commit
            or value.get('nativePoints') != 542040):
        raise ValueError('signed index does not bind original science commit')
    return hashlib.sha256(raw).hexdigest()


def verify_data_d2_signature(index: Path, authority: Authority, run: dict, *, runner=None) -> str:
    """Require the actual independent issuer *and* actual Data caller SHA.

    This helper is not a complete D2 admission: existing geometry, 72-frame,
    NoData, original inventory, expiry, byte budgets and artifact provenance
    remain mandatory. No readiness or publication mutation is performed.
    """
    validate_caller(run, authority)
    digest = index_binding(index, authority)
    cmd = ['gh', 'attestation', 'verify', str(index),
           '--repo', DATA, '--signer-workflow', SIGNER,
           '--signer-digest', authority.signer_sha,
           '--source-ref', 'refs/heads/main', '--source-digest', authority.data_sha,
           '--predicate-type', PREDICATE, '--deny-self-hosted-runners', '--format', 'json']
    try:
        result = (runner or subprocess.run)(cmd, check=True, text=True, capture_output=True, timeout=60)
        proof = json.loads(result.stdout)
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        raise ValueError('independent D2 SLSA verification failed') from error
    if not isinstance(proof, list) or not proof:
        raise ValueError('independent D2 original attestation absent')
    # gh has already verified the certificate/signing trust chain. Reject any
    # unrelated subject; require the true index bytes and provenance type.
    invocation = f'https://github.com/{DATA}/actions/runs/{authority.run_id}/attempts/{authority.run_attempt}'
    for entry in proof:
        if not isinstance(entry, dict):
            continue
        v = entry.get('verificationResult', {}).get('statement', {})
        if (v.get('predicateType') == PREDICATE
                and v.get('predicate', {}).get('runDetails', {}).get('metadata', {}).get('invocationId') == invocation
                and any(isinstance(s, dict) and s.get('digest', {}).get('sha256') == digest
                        for s in v.get('subject', []))):
            if index_binding(index, authority) != digest:
                raise ValueError('D2 index changed during verification')
            return digest
    raise ValueError('independent D2 signed subject differs from original index')


def require_protected_data_main(get: Callable, data_sha: str) -> None:
    ref = get(f'repos/{DATA}/branches/main')
    if (ref.get('name') != 'main' or ref.get('protected') is not True
            or ref.get('commit', {}).get('sha') != data_sha):
        raise ValueError('independent D2 Data Main changed or is not protected')


@dataclass(frozen=True)
class DataD2Admission:
    """Trusted consumer context from promoted policy + original Actions metadata.

    The archive cannot supply this object. Actual consumer independently verifies
    the original artifact, run, science ancestry and official SLSA signature
    immediately before admission; there is never a legacy-verifier fallback.
    """
    authority: Authority
    workflow_id: int
    artifact_id: int
    artifact_digest: str
    get: Callable
    latest_guard: Callable[[], None]

    def __post_init__(self):
        if (not isinstance(self.authority, Authority) or not positive(self.workflow_id)
                or not positive(self.artifact_id) or not callable(self.get) or not callable(self.latest_guard)
                or not re.fullmatch(r'sha256:[a-f0-9]{64}', str(self.artifact_digest))):
            raise ValueError('trusted independent D2 artifact context missing')

    def recheck_latest(self) -> None:
        self.latest_guard()

    def verify_original(self, index: Path, trusted_index_sha256: str) -> str:
        a = self.authority
        def read_original():
            require_protected_data_main(self.get, a.data_sha)
            preserve_science(self.get, a.science)
            artifact = resolve_data_d2_artifact(self.get, a, self.workflow_id)
            if (artifact['artifactId'] != self.artifact_id
                    or artifact['artifactDigest'] != self.artifact_digest):
                raise ValueError('independent D2 artifact differs from selected immutable original')
            return artifact
        first = read_original()
        run = self.get(f'repos/{DATA}/actions/runs/{a.run_id}')
        if run.get('workflow_id') != self.workflow_id:
            raise ValueError('independent D2 original workflow changed')
        digest = verify_data_d2_signature(index, a, run)
        if digest != trusted_index_sha256 or read_original() != first or index_binding(index, a) != digest:
            raise ValueError('independent D2 original changed during consumer verification')
        self.recheck_latest()
        return digest
