#!/usr/bin/env python3
"""Collect authentic GitHub MID RUC observer ZIPs for censored P1/P5 analysis.

Read-only: no schedule dispatch, publication, change to Pages/Worker, or SLO claim.
The GitHub API run inventory is independently fetched, bounded and preserved.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
from urllib.parse import urlparse
from urllib.request import Request, build_opener, HTTPRedirectHandler

from ruc_observer_artifact_bundle import read_artifact, bundle, utc, json_strict

REPO = 'MeteoMartini/MID'
WORKFLOW = 'mid-ruc-availability-observer.yml'
API = 'https://api.github.com'
SHA = re.compile(r'^[a-f0-9]{40}$')
NAME = re.compile(r'^dwd-ruc-observation-(\d+)-(\d+)$')
MAX_PAGES = 18
MAX_RUNS = 1500
MAX_ARTIFACT_PAGES = 64
MAX_RUN_ARTIFACT_PAGES = 3  # max 300 per authenticated observer workflow run
MAX_ZIP_DOWNLOADS = 800
MAX_ZIP_BYTES = 2_000_000
EXACT_RUN_CORE_RESERVE = 32  # leave headroom for other repository workflows


def safe_redirect_host(url):
    p = urlparse(url)
    host = (p.hostname or '').lower()
    return (p.scheme == 'https' and not p.username and not p.password and not p.fragment
            and (host == 'api.github.com' or host == 'github.com'
                 or host.endswith('.githubusercontent.com')
                 or host.endswith('.blob.core.windows.net')))


class SafeArtifactRedirect(HTTPRedirectHandler):
    def redirect_request(self, request, fp, code, msg, headers, newurl):
        if not safe_redirect_host(newurl):
            raise ValueError('untrusted artifact download redirect')
        # Never forward the GitHub API bearer token to an artifact CDN.
        new = Request(newurl, method='GET', headers={'User-Agent': 'MID-RUC-artifact-readback/1'})
        return new


def read_core_remaining(headers):
    """Only live core-rate-limit headers establish an exact-run budget."""
    remaining = headers.get('X-RateLimit-Remaining')
    limit = headers.get('X-RateLimit-Limit')
    if (headers.get('X-RateLimit-Resource') != 'core'
            or not isinstance(remaining, str) or not re.fullmatch(r'[0-9]{1,9}', remaining)
            or not isinstance(limit, str) or not re.fullmatch(r'[0-9]{1,9}', limit)):
        return None
    remaining, limit = int(remaining), int(limit)
    return remaining if 0 <= remaining <= limit and limit > 0 else None


class RepositoryArtifactPaginationError(ValueError):
    """Retryable repository-list transport inconsistency, not missing ZIPs."""
    def __init__(self, reason, *, page, expected, seen, entries):
        self.reason = reason
        self.page = page
        super().__init__(f'{reason}; page={page}, expected={expected}, seen={seen}, entries={entries}')


class GitHubReadOnly:
    def __init__(self, token):
        if not isinstance(token, str) or len(token.strip()) < 8:
            raise ValueError('missing read-only GitHub bearer token')
        self.token = token.strip()
        self.opener = build_opener(SafeArtifactRedirect())
        self.remaining_core_requests = None
        self.core_request_floor = 0

    def get(self, path, *, binary=False):
        if not path.startswith(f'/repos/{REPO}/actions/') or '\n' in path:
            raise ValueError('untrusted GitHub API endpoint')
        if self.core_request_floor and self.remaining_core_requests is None:
            raise ValueError('exact-run recovery core rate budget no longer proven')
        if self.remaining_core_requests is not None:
            if self.remaining_core_requests <= self.core_request_floor:
                raise ValueError('bounded GitHub core rate budget exhausted')
            # Count a ZIP request even if its final CDN response has no API headers.
            self.remaining_core_requests -= 1
        request = Request(API + path, headers={
            'Accept': 'application/vnd.github+json',
            'Authorization': 'Bearer ' + self.token,
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'MID-RUC-artifact-readback/1',
        })
        with self.opener.open(request, timeout=25) as reply:
            if reply.status != 200:
                raise RuntimeError('GitHub API HTTP status not OK')
            if not binary:
                self.remaining_core_requests = read_core_remaining(reply.headers)
                if self.core_request_floor and self.remaining_core_requests is None:
                    raise ValueError('exact-run recovery core rate budget no longer proven')
            raw = reply.read((MAX_ZIP_BYTES if binary else 6_000_000) + 1)
        if not raw or len(raw) > (MAX_ZIP_BYTES if binary else 6_000_000):
            raise ValueError('GitHub response missing or over budget')
        if binary:
            return raw
        return json_strict(raw)

    def list_runs(self, page):
        return self.get(f'/repos/{REPO}/actions/workflows/{WORKFLOW}/runs?per_page=100&page={page}')

    def list_repository_artifacts(self, page):
        # One paginated repository inventory instead of a REST request for
        # every observer run (GitHub Actions GITHUB_TOKEN is rate limited).
        return self.get(f'/repos/{REPO}/actions/artifacts?per_page=100&page={page}')

    def list_run_artifacts(self, run_id, page):
        if type(run_id) is not int or run_id <= 0 or type(page) is not int or page <= 0:
            raise ValueError('invalid authenticated run-artifact request')
        return self.get(f'/repos/{REPO}/actions/runs/{run_id}/artifacts?per_page=100&page={page}')

    def download_zip(self, artifact_id):
        return self.get(f'/repos/{REPO}/actions/artifacts/{artifact_id}/zip', binary=True)

    def list_run_jobs(self, run_id):
        """Inspect ONLY a successful observer without a ZIP; no workflow dispatch."""
        if type(run_id) is not int or run_id <= 0:
            raise ValueError('invalid read-only GitHub job request')
        return self.get(f'/repos/{REPO}/actions/runs/{run_id}/jobs?per_page=100')


def classify_absent_artifact(client, run):
    """Classify absence without inventing DWD observations or release success.

    A GitHub successful job can be the expected result of the original
    release-lineage guard when all observation and upload steps are skipped.
    Authenticate its exact job, SHA and run attempt before calling it gated.
    Other green-but-unexplained missing ZIPs remain UNKNOWN.
    """
    if run['status'] != 'completed':
        return 'incomplete-run-no-zip'
    if run['conclusion'] == 'skipped':
        return 'expected-workflow-skip-no-zip'
    if run['conclusion'] != 'success':
        return 'non-success-run-no-zip'
    payload = client.list_run_jobs(run['runId'])
    jobs = payload.get('jobs') if isinstance(payload, dict) else None
    count = payload.get('total_count') if isinstance(payload, dict) else None
    if (type(count) is not int or not 0 <= count <= 100
            or not isinstance(jobs, list) or len(jobs) != count):
        raise ValueError('incomplete/untrusted successful missing-artifact job inventory')
    if len(jobs) != 1:
        return 'unverified-success-no-zip'
    job = jobs[0]
    if (not isinstance(job, dict) or job.get('run_id') != run['runId']
            or job.get('run_attempt') != run['runAttempt']
            or job.get('head_sha') != run['headSha']):
        raise ValueError('successful missing-artifact job identity mismatch')
    if (job.get('name') != 'observe' or job.get('status') != 'completed'
            or job.get('conclusion') != 'success'):
        return 'unverified-success-no-zip'
    steps = job.get('steps')
    if not isinstance(steps, list) or len(steps) > 100:
        raise ValueError('untrusted observer job-step inventory')
    states = {}
    for step in steps:
        if (not isinstance(step, dict) or not isinstance(step.get('name'), str)
                or step.get('name') in states
                or step.get('conclusion') not in ('success', 'failure', 'skipped',
                                                 'cancelled', None)):
            raise ValueError('untrusted or duplicated observer job-step evidence')
        states[step['name']] = step['conclusion']
    # The original 2026-11-01 observer version intentionally skipped upload
    # on release window drift; newer versions use an always() status artifact.
    guard = 'SHA-gebundenen Stable/Main-Releasezustand vor jeder Probe prüfen'
    withheld = ('DWD-Verzeichnisverfügbarkeit ohne GRIB-Download beobachten',
                'Öffentlichen Pages-/Worker-Readback separat erfassen (kein App-/SLO-Beweis)',
                'Stichproben für sieben Tage auswertbar sichern')
    if states.get(guard) == 'success' and all(states.get(k) == 'skipped' for k in withheld):
        return 'lineage-gated-no-sampling-or-zip'
    return 'unverified-success-no-zip'



def parse_observed_runs(client, cutoff):
    first = cutoff - timedelta(hours=192)  # preserve brackets for 168 model hours
    results = {}
    total_seen = 0
    reached_earlier = False
    for page in range(1, MAX_PAGES + 1):
        batch = client.list_runs(page)
        entries = batch.get('workflow_runs') if isinstance(batch, dict) else None
        if not isinstance(entries, list) or len(entries) > 100:
            raise ValueError('untrusted observer workflow run page')
        if not entries:
            reached_earlier = True
            break
        for run in entries:
            if not isinstance(run, dict):
                raise ValueError('invalid observer run record')
            run_id, attempt = run.get('id'), run.get('run_attempt')
            if (type(run_id) is not int or run_id <= 0 or type(attempt) is not int or attempt <= 0
                    or not isinstance(run.get('created_at'), str)):
                raise ValueError('invalid observer run provenance')
            when = utc(run['created_at'])
            if when < first:
                reached_earlier = True
                continue
            if when > cutoff:
                continue
            if run.get('head_branch') != 'main' or not isinstance(run.get('head_sha'), str) or not SHA.fullmatch(run['head_sha']):
                raise ValueError('unexpected source for observer workflow run')
            if run.get('event') not in ('schedule', 'workflow_dispatch', 'workflow_run'):
                raise ValueError('unexpected observer event')
            if run.get('status') not in ('completed', 'queued', 'in_progress', 'waiting', 'pending', 'requested'):
                raise ValueError('unknown observer run status')
            if run_id in results:
                raise ValueError('duplicate observer workflow run ID')
            results[run_id] = {
                'runId': run_id, 'runAttempt': attempt,
                'createdAtUtc': run['created_at'],
                'event': run['event'],
                'headSha': run['head_sha'],
                'status': run['status'],
                'conclusion': run.get('conclusion'),
            }
            total_seen += 1
            if total_seen > MAX_RUNS:
                raise ValueError('unbounded observer API run inventory')
        if reached_earlier:
            break
        if len(entries) < 100:
            reached_earlier = True
            break
    if not reached_earlier:
        raise ValueError('GitHub observer pagination incomplete')
    return sorted(results.values(), key=lambda x: x['runId'])



def select_bounded_polls(rows):
    """One representative observer attempt per 15-minute slot.

    The optional Watchdog fallback is five minutes after a schedule poll.
    Prefer the native schedule; retain the fallback when schedule is absent.
    Duplicates are explicitly accounted for, never treated as independent
    samples. Manual dispatches retain independent diagnostic provenance.
    """
    selected = {}
    suppressed = []
    def rank(row):
        if row['status'] != 'completed':
            return 0
        if row.get('conclusion') != 'success':
            return 1
        return 3 if row.get('event') == 'schedule' else 2
    for row in rows:
        if row.get('event') == 'workflow_dispatch':
            key = ('manual', row['runId'])
        else:
            observed = utc(row['createdAtUtc'])
            minute = (observed.minute // 15) * 15
            key = ('slot', observed.replace(minute=minute, second=0, microsecond=0))
        old = selected.get(key)
        if old is None:
            selected[key] = row
        elif (rank(row), row['runId']) > (rank(old), old['runId']):
            suppressed.append(old)
            selected[key] = row
        else:
            suppressed.append(row)
    return sorted(selected.values(), key=lambda x: x['runId']), suppressed


def index_run_artifacts(client, rows):
    """Bounded exact-run REST fallback when historical repository inventory is huge.

    GitHub's per-run artifact endpoint proves which observation attempt owns
    the archive. Every page is accounted for; a truncated response is fatal.
    Missing/expired observations remain gaps, not invented negative polls.
    """
    found, seen_ids = {}, set()
    for run in rows:
        run_id, attempt = run['runId'], run['runAttempt']
        total = None
        for page in range(1, MAX_RUN_ARTIFACT_PAGES + 1):
            response = client.list_run_artifacts(run_id, page)
            batch = response.get('artifacts') if isinstance(response, dict) else None
            n = response.get('total_count') if isinstance(response, dict) else None
            if (type(n) is not int or not 0 <= n <= 100 * MAX_RUN_ARTIFACT_PAGES
                    or not isinstance(batch, list) or len(batch) > 100):
                raise ValueError('untrusted per-run artifact pagination')
            if total is None:
                total = n
            elif total != n:
                raise ValueError('per-run artifact pagination changed during read')
            for art in batch:
                if not isinstance(art, dict) or type(art.get('id')) is not int or art['id'] <= 0:
                    raise ValueError('invalid per-run artifact ID')
                if art['id'] in seen_ids:
                    raise ValueError('duplicate GitHub artifact ID across run pages')
                seen_ids.add(art['id'])
                parent = art.get('workflow_run')
                if not isinstance(parent, dict) or parent.get('id') != run_id:
                    raise ValueError('GitHub run-artifact parent identity mismatch')
                name = art.get('name')
                match = NAME.fullmatch(name) if isinstance(name, str) else None
                if match and tuple(int(v) for v in match.groups()) == (run_id, attempt):
                    key = (run_id, attempt)
                    if key in found:
                        raise ValueError('duplicate named GitHub observer artifacts')
                    found[key] = art
            if page * 100 >= total:
                if (page - 1) * 100 + len(batch) != total:
                    raise ValueError('incomplete per-run artifact pagination')
                break
            if len(batch) != 100:
                raise ValueError('incomplete per-run artifact pagination')
        else:
            raise ValueError('per-run artifact inventory exceeds bounded limit')
    return found


def require_exact_run_budget(client, rows):
    """Reserve worst-case exact-run listing pages and successful ZIP GETs.

    A shared token may lose capacity concurrently; subsequent GETs still
    enforce the live remaining budget and stop on provider HTTP errors.
    Never sleep, rotate credentials or reuse a partial repository scan.
    """
    downloads = sum(run['status'] == 'completed' and run.get('conclusion') == 'success'
                    for run in rows)
    needed = len(rows) * MAX_RUN_ARTIFACT_PAGES + downloads + EXACT_RUN_CORE_RESERVE
    remaining = getattr(client, 'remaining_core_requests', None)
    if type(remaining) is not int or remaining < needed:
        observed = remaining if type(remaining) is int else 'unknown'
        raise ValueError(f'exact-run recovery core budget insufficient: remaining={observed}, required={needed}')
    client.core_request_floor = EXACT_RUN_CORE_RESERVE


def _scan_repository_artifacts_once(client, rows):
    """Fully paginate bounded GitHub repository artifact inventory once.

    Reject incomplete/changing pagination rather than treating omitted pages
    as missing DWD observations. GitHub-supplied workflow_run identity must
    agree with the expected observer run and attempt.
    """
    expected = {(x['runId'], x['runAttempt']) for x in rows}
    found = {}
    seen_ids = set()
    total = None
    first_page_ids = None
    for page in range(1, MAX_ARTIFACT_PAGES + 1):
        response = client.list_repository_artifacts(page)
        if not isinstance(response, dict):
            raise ValueError('invalid repository artifact response')
        batch = response.get('artifacts')
        n = response.get('total_count')
        if (type(n) is not int or n < 0 or not isinstance(batch, list) or len(batch) > 100):
            raise ValueError('unbounded or malformed repository artifact pagination')
        # Years of unrelated CI uploads can legitimately exceed this scan's
        # budget. Never call it a missing observer ZIP: switch to exact-run
        # authenticated pagination without requiring full-repo enumeration.
        if n > MAX_ARTIFACT_PAGES * 100:
            if page != 1:
                raise RepositoryArtifactPaginationError('repository artifact pagination changed during read',
                    page=page, expected=total, seen=len(seen_ids), entries=len(batch))
            require_exact_run_budget(client, rows)
            return index_run_artifacts(client, rows), 'bounded-exact-run-pagination'
        if total is None:
            total = n
        elif total != n:
            raise RepositoryArtifactPaginationError('repository artifact pagination changed during read',
                page=page, expected=total, seen=len(seen_ids), entries=len(batch))
        if page == 1:
            first_page_ids = tuple(art.get('id') if isinstance(art, dict) else None for art in batch)
        for art in batch:
            if not isinstance(art, dict) or type(art.get('id')) is not int:
                raise ValueError('invalid GitHub repository artifact')
            if art['id'] in seen_ids:
                raise ValueError('duplicate GitHub artifact ID across pages')
            seen_ids.add(art['id'])
            name = art.get('name', '')
            match = NAME.fullmatch(name) if isinstance(name, str) else None
            if match:
                key = tuple(int(v) for v in match.groups())
                if key in expected:
                    parent = art.get('workflow_run')
                    if not isinstance(parent, dict) or parent.get('id') != key[0]:
                        raise ValueError('GitHub artifact workflow run identity mismatch')
                    if key in found:
                        raise ValueError('duplicate named GitHub observer artifacts')
                    found[key] = art
        if page * 100 >= total:
            if len(seen_ids) != total:
                raise RepositoryArtifactPaginationError('repository artifact pagination incomplete',
                    page=page, expected=total, seen=len(seen_ids), entries=len(batch))
            # Offset pagination is not a snapshot: concurrent GitHub Actions
            # uploads can shift page boundaries EVEN if a later total matches.
            # Confirm the immutable first-page ID order and total at scan end.
            first_again = client.list_repository_artifacts(1)
            recent = first_again.get('artifacts') if isinstance(first_again, dict) else None
            recent_total = first_again.get('total_count') if isinstance(first_again, dict) else None
            if (recent_total != total or not isinstance(recent, list)
                    or tuple(x.get('id') if isinstance(x, dict) else None for x in recent) != first_page_ids):
                raise RepositoryArtifactPaginationError('repository artifact pagination changed during read',
                    page=page, expected=total, seen=len(seen_ids), entries=len(recent) if isinstance(recent, list) else 'unknown')
            return found, 'bounded-repository-pagination'
        if len(batch) != 100:
            raise RepositoryArtifactPaginationError('repository artifact pagination incomplete',
                page=page, expected=total, seen=len(seen_ids), entries=len(batch))
    raise ValueError('repository artifact pagination exceeds bounded limit')


def index_repository_artifacts(client, rows):
    """Retry a WHOLE authenticated inventory on observed concurrent uploads.

    Never reuse partial pages or infer a missing observation from a race.
    Only a stable and complete SHA/parent-checked scan can be returned.
    Persistent churn may recover only via a fresh exact-run inventory with
    a proven worst-case API budget. Otherwise it remains an explicit failure.
    Neither inventory mode authorizes a 168h-SLO pass.
    """
    max_attempts = 3
    for attempt in range(max_attempts):
        try:
            return _scan_repository_artifacts_once(client, rows)
        except RepositoryArtifactPaginationError as error:
            if attempt == max_attempts - 1:
                try:
                    require_exact_run_budget(client, rows)
                except ValueError as budget_error:
                    raise ValueError(
                        f'repository artifact pagination changed during read after 3 full attempts; '
                        f'last={error}; {budget_error}') from error
                return index_run_artifacts(client, rows), 'bounded-exact-run-pagination-after-repository-drift'
    raise AssertionError('unreachable repository inventory retry state')


def collect(client, *, cutoff_utc, output_dir):
    cutoff = utc(cutoff_utc)
    if cutoff > datetime.now(timezone.utc) + timedelta(minutes=1):
        raise ValueError('future cutoff')
    output_dir = Path(output_dir)
    if output_dir.exists() or not output_dir.parent.is_dir() or output_dir.is_symlink():
        raise ValueError('output directory exists or parent missing')
    inventory = parse_observed_runs(client, cutoff)
    rows, suppressed = select_bounded_polls(inventory)
    if len(rows) > MAX_ZIP_DOWNLOADS:
        raise ValueError('bounded original ZIP observation budget exceeded')
    artifact_index, inventory_mode = index_repository_artifacts(client, rows)
    # Build all evidence inside a private scratch directory. Nothing gets
    # published, and a failing sample leaves no partially trusted report.
    scratch = Path(tempfile.mkdtemp(prefix='.ruc-gh-observations-', dir=output_dir.parent))
    try:
        evidence = scratch/'artifacts'
        evidence.mkdir()
        records = []
        chosen_paths = []
        for run in rows:
            run_id, attempt = run['runId'], run['runAttempt']
            result = dict(run, artifactState='missing-or-unavailable', archiveSha256=None,
                          archiveDigestVerified=False)
            expected_name = f'dwd-ruc-observation-{run_id}-{attempt}'
            art = artifact_index.get((run_id, attempt))
            if art is None:
                result['artifactAbsenceClass'] = classify_absent_artifact(client, run)
            if art is not None:
                workflow_run = art.get('workflow_run')
                if workflow_run is not None and (not isinstance(workflow_run, dict) or workflow_run.get('id') != run_id):
                    raise ValueError('GitHub artifact workflow run identity mismatch')
                size = art.get('size_in_bytes')
                artid = art.get('id')
                if type(artid) is not int or artid <= 0 or type(size) is not int or size < 1 or size > MAX_ZIP_BYTES:
                    raise ValueError('invalid original GitHub artifact size or ID')
                if type(art.get('expired')) is not bool:
                    raise ValueError('artifact expiration status unknown')
                if art.get('expired') is True:
                    result['artifactState'] = 'expired'
                elif run['status'] != 'completed':
                    result['artifactState'] = 'incomplete-run'
                elif run['conclusion'] != 'success':
                    result['artifactState'] = 'non-success-run'
                else:
                    raw = client.download_zip(artid)
                    if len(raw) > MAX_ZIP_BYTES:
                        raise ValueError('original observer archive exceeds budget')
                    digest = hashlib.sha256(raw).hexdigest()
                    announced = art.get('digest')
                    if announced is not None and announced != 'sha256:' + digest:
                        raise ValueError('original GitHub artifact SHA-256 mismatch')
                    zip_path = evidence/(expected_name + '.zip')
                    zip_path.write_bytes(raw)
                    decoded = read_artifact(zip_path)
                    if decoded['runId'] != run_id or decoded['runAttempt'] != attempt:
                        raise ValueError('downloaded observer identity mismatch')
                    if decoded.get('stableSha') and decoded['stableSha'] != run['headSha']:
                        raise ValueError('observer status SHA differs from authenticated GitHub workflow head')
                    result['archiveSha256'] = digest
                    result['archiveDigestVerified'] = announced is not None
                    result['artifactState'] = decoded['kind']
                    result['artifactId'] = artid
                    chosen_paths.append(zip_path)
            records.append(result)
        manifest_rows = [{'runId': x['runId'], 'runAttempt': x['runAttempt']} for x in rows]
        summary, directory, readbacks = bundle(chosen_paths, cutoff_utc, manifest_rows)
        summary['githubInventorySource'] = 'GitHub REST actions workflow runs + artifacts (read-only)'
        summary['githubRunInventoryComplete'] = True
        summary['originalGithubObserverRunsInWindow'] = len(inventory)
        summary['supersededSameSlotRuns'] = len(suppressed)
        summary['suppressedObserverRunIds'] = [row['runId'] for row in suppressed]
        summary['artifactInventoryFetchMode'] = inventory_mode
        summary['observerRunRecords'] = records
        absence = {}
        for record in records:
            kind = record.get('artifactAbsenceClass')
            if kind is not None:
                absence[kind] = absence.get(kind, 0) + 1
        summary['noArtifactEntryProvenance'] = {
            'schema': 'mid.ruc.observer-zip-absence-classes.v1',
            'totalAbsentZipEntries': sum(absence.values()),
            'classes': dict(sorted(absence.items())),
            'evidenceLimit': 'authenticated GitHub run/job-step evidence; no DWD GRIB/first publication or SLO proof',
        }
        summary['archiveSha256AuthenticatedViaGithubApiOnly'] = True
        summary['complete168hNativeGribOrClientSloProof'] = False
        for name, data in (('github-run-manifest.json', manifest_rows), ('provenance.json', summary)):
            with (scratch/name).open('x', encoding='utf8') as file:
                json.dump(data, file, ensure_ascii=False, sort_keys=True, indent=2, allow_nan=False)
                file.write('\n')
        for name, items in (('directory.jsonl', directory), ('readbacks.jsonl', readbacks)):
            with (scratch/name).open('x', encoding='utf8') as file:
                for item in items:
                    file.write(json.dumps(item, ensure_ascii=False, sort_keys=True, allow_nan=False)+'\n')
        scratch.rename(output_dir)
        return summary
    finally:
        if scratch.exists():
            shutil.rmtree(scratch)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cutoff-utc', required=True)
    parser.add_argument('--output-dir', required=True, type=Path)
    opts = parser.parse_args()
    if os.environ.get('GITHUB_REPOSITORY') not in (None, REPO):
        parser.error('foreign GitHub repository')
    reader = GitHubReadOnly(os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN', ''))
    output = collect(reader, cutoff_utc=opts.cutoff_utc, output_dir=opts.output_dir)
    print(json.dumps({'schema': output['schema'], 'githubRunInventoryComplete': True,
                      'selectedGitHubRuns': output['distinctGitHubRunsSelected'],
                      'observedDirectorySamples': output['directorySamples'],
                      'observedPublicReadbacks': output['publicReadbacks'],
                      'productionSloAuthorized': False}, sort_keys=True))


if __name__ == '__main__':
    main()
