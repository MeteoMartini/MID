"""Authenticate native MID-Data Full artifacts and the promoted MID science source."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys

REPOSITORY = 'MeteoMartini/MID-Data'
REPOSITORY_ID = 1495237160
SCIENCE_REPOSITORY = 'MeteoMartini/MID'
WORKFLOW = '.github/workflows/produce.yml'
SCHEMA = 'mid.data.full-prepared.v1'
RECEIPT = 'prepared-snapshot-proof.json'
SHA = re.compile(r'[a-f0-9]{40}')


def git(repo, *args):
    return subprocess.check_output(['git', '-C', str(repo), *args], text=True, timeout=60).strip()


def positive(value):
    return type(value) is int and value > 0


def api(repository, path):
    return json.loads(subprocess.check_output(
        ['gh', 'api', '--hostname', 'github.com', '--method', 'GET',
         f'repos/{repository}/{path}'], text=True, timeout=30))


def authenticate_original(get, run_id, publisher_sha):
    """Resolve only an original successful prepare at this reviewed publisher."""
    if not positive(run_id) or not SHA.fullmatch(publisher_sha):
        raise ValueError('invalid native Full source identity')
    run = get(f'actions/runs/{run_id}')
    own = lambda repo: repo.get('id') == REPOSITORY_ID and repo.get('full_name') == REPOSITORY
    attempt = run.get('run_attempt')
    if (run.get('id') != run_id or not positive(attempt)
            or run.get('path') != WORKFLOW or run.get('head_branch') != 'main'
            or run.get('head_sha') != publisher_sha
            or run.get('event') not in ('schedule', 'workflow_dispatch')
            or not own(run.get('repository', {})) or not own(run.get('head_repository', {}))):
        raise ValueError('untrusted native Full workflow')
    jobs = get(f'actions/runs/{run_id}/attempts/{attempt}/jobs?per_page=100')
    rows = jobs.get('jobs')
    if (not isinstance(rows, list) or not rows or len(rows) >= 100
            or jobs.get('total_count') != len(rows)
            or len({row.get('id') for row in rows}) != len(rows)):
        raise ValueError('incomplete native Full jobs')
    prepares = [row for row in rows if row.get('name') == 'prepare']
    if len(prepares) != 1:
        raise ValueError('ambiguous native Full prepare')
    prepare = prepares[0]
    if (prepare.get('status') != 'completed' or prepare.get('conclusion') != 'success'
            or prepare.get('run_id') != run_id or prepare.get('run_attempt') != attempt
            or prepare.get('head_sha') != publisher_sha):
        raise ValueError('native Full preparation did not succeed')
    artifacts = get(f'actions/runs/{run_id}/artifacts?per_page=100')
    rows = artifacts.get('artifacts')
    if not isinstance(rows, list) or len(rows) >= 100 or artifacts.get('total_count') != len(rows):
        raise ValueError('incomplete native Full artifacts')
    result = {'producer_repository': REPOSITORY, 'producer_run_id': str(run_id),
              'producer_event_sha': publisher_sha, 'producer_run_attempt': str(attempt)}
    for label in ('data', 'rollback'):
        matches = [row for row in rows if row.get('name') == f'mid-ruc-{label}-{run_id}-{attempt}']
        if len(matches) != 1:
            raise ValueError('missing or ambiguous native Full ' + label)
        artifact = matches[0]
        if (not positive(artifact.get('id')) or artifact.get('expired') is not False
                or not re.fullmatch(r'sha256:[a-f0-9]{64}', str(artifact.get('digest', '')))
                or artifact.get('workflow_run', {}).get('id') != run_id
                or not positive(artifact.get('size_in_bytes'))
                or artifact['size_in_bytes'] >= 1_000_000_000):
            raise ValueError('invalid native Full artifact')
        result[label + '_artifact_id'] = str(artifact['id'])
    # The source attempt may advance while a publisher is reading artifacts.
    final = get(f'actions/runs/{run_id}')
    for key in ('id', 'run_attempt', 'head_sha', 'path', 'event', 'head_branch'):
        if final.get(key) != run.get(key):
            raise ValueError('native Full run changed during resolution')
    return result


def science_module(repo):
    sys.path.insert(0, str((Path(repo) / 'tools/ruc').resolve()))
    import prepared_snapshot
    return prepared_snapshot


def seal(snapshot, science_repo, producer_repo, env=os.environ):
    science = science_module(science_repo)
    source_sha = git(science_repo, 'rev-parse', 'HEAD')
    publisher_sha = git(producer_repo, 'rev-parse', 'HEAD')
    if (env.get('GITHUB_REPOSITORY') != REPOSITORY
            or env.get('GITHUB_REPOSITORY_ID') != str(REPOSITORY_ID)
            or env.get('GITHUB_REF') != 'refs/heads/main'
            or env.get('GITHUB_REF_PROTECTED') != 'true'
            or env.get('GITHUB_SHA') != publisher_sha
            or env.get('GITHUB_EVENT_NAME') not in ('schedule', 'workflow_dispatch')):
        raise ValueError('native Full sealing requires protected original execution')
    run_id, attempt = int(env['GITHUB_RUN_ID']), int(env['GITHUB_RUN_ATTEMPT'])
    if not positive(run_id) or not positive(attempt):
        raise ValueError('invalid original run/attempt')
    report = science.verify_bytes(snapshot)
    receipt = {'schema': SCHEMA,
               'producer': {'repository': REPOSITORY, 'repositoryId': REPOSITORY_ID,
                            'workflow': WORKFLOW, 'eventSha': publisher_sha,
                            'runId': run_id, 'runAttempt': attempt},
               'science': {'repository': SCIENCE_REPOSITORY, 'sourceSha': source_sha},
               'compatibilitySha256': science.compatibility(science_repo), 'snapshot': report}
    path = Path(snapshot) / RECEIPT
    if path.exists() or path.is_symlink():
        raise ValueError('native Full receipt must be new')
    raw = science.packed(receipt)
    if report['physicalBytes'] + len(raw) >= 900_000_000:
        raise ValueError('native Full snapshot budget')
    path.write_bytes(raw)
    return receipt


def verify_identity(receipt, expected):
    producer = receipt.get('producer', {})
    if (receipt.get('schema') != SCHEMA or producer.get('repository') != REPOSITORY
            or producer.get('repositoryId') != REPOSITORY_ID or producer.get('workflow') != WORKFLOW
            or producer.get('eventSha') != expected['producer_event_sha']
            or producer.get('runId') != int(expected['producer_run_id'])
            or producer.get('runAttempt') != int(expected['producer_run_attempt'])
            or receipt.get('science', {}).get('repository') != SCIENCE_REPOSITORY
            or not SHA.fullmatch(str(receipt.get('science', {}).get('sourceSha', '')))):
        raise ValueError('native Full receipt differs from authenticated original')


def admit(snapshot, science_repo, expected):
    science = science_module(science_repo)
    receipt = json.loads((Path(snapshot) / RECEIPT).read_bytes())
    verify_identity(receipt, expected)
    git(science_repo, 'merge-base', '--is-ancestor', receipt['science']['sourceSha'], 'HEAD')
    if receipt.get('compatibilitySha256') != science.compatibility(science_repo):
        raise ValueError('native Full science differs from promoted consumer')
    report = science.verify_bytes(snapshot)
    if report != receipt.get('snapshot'):
        raise ValueError('native Full original bytes changed')
    return {'schema': 'mid.data.full-admission.v1', 'producer': receipt['producer'],
            'science': receipt['science'], 'snapshot': report,
            'consumerSha': git(science_repo, 'rev-parse', 'HEAD'), 'recalculated': False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=('resolve', 'seal', 'admit'))
    parser.add_argument('--snapshot', type=Path)
    parser.add_argument('--science', type=Path, default=Path('.mid'))
    parser.add_argument('--producer-repo', type=Path, default=Path('.'))
    parser.add_argument('--run-id', type=int)
    parser.add_argument('--publisher-sha')
    parser.add_argument('--identity', type=Path, default=Path('producer.json'))
    args = parser.parse_args()
    if args.mode == 'resolve':
        result = authenticate_original(lambda path: api(REPOSITORY, path), args.run_id, args.publisher_sha)
        with open(os.environ['GITHUB_OUTPUT'], 'a') as output:
            for key, value in result.items():
                output.write(f'{key}={value}\n')
    elif args.mode == 'seal':
        result = seal(args.snapshot, args.science, args.producer_repo)
    else:
        expected = json.loads(args.identity.read_bytes())
        result = admit(args.snapshot, args.science, expected)
    print(json.dumps(result, sort_keys=True))


if __name__ == '__main__':
    main()
