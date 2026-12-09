"""Read-only qualification of ONE already-published historical Pages baseline.

This does not change the failed run's result, authorize a retry/write, or admit
mixed producer/consumer evidence. All product gates are read from attempt 3;
attempt 4 supplies only the successful finalizer/catalogue. GitHub's retained
job copies in attempt 4 are never counted as new product executions. Immutable
archive digest and live public-byte proof remain mandatory in the caller.
"""
from copy import deepcopy

RUN = 48102005731
STABLE = '6ffbf2b6658aca37dd6b76dad1d35375cb65816c'
SOURCE = 'ee4c0c7f98c992f6e720954711c689ea31c97986'
WORKFLOW = '.github/workflows/install-mid.yml'
BLOB = '93ec7e7157a9ad98f0505f54ba2bd56f07267461'
REPO = 'MeteoMartini/MID'
ACTOR = 'mid-release-bot-meteomartini[bot]'
PAGE = 'MID auf GitHub Pages veröffentlichen · Versuch 3'
FINAL = 'Erfolgreichen Pages-/Worker-Release finalisieren'
CATALOG = 'SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'
SIGNER = 'Installer-Build unabhängig prüfen und signieren'
SIGN_STEPS = ('Installer-Originaldaten unabhängig prüfen',
              'Nur verifizierten Installer-Build signieren',
              'Signierten Installer-Buildbeleg übertragen')
CONSUMER_STEPS = ('Signierten Installer-Build vor Regressionen unabhängig prüfen',
                  'Unveränderliche Consumerquittung übertragen')
PRODUCT = {
    'Release-ZIP prüfen und immutable Snapshot vorbereiten',
    'Release-Core, Build, Audit und iOS prüfen', SIGNER,
    'Vollständig geprüften Release sammeln und committen',
    'Geprüften MID-Worker sicher automatisch veröffentlichen', PAGE,
    'Pages-Retry abkühlen · 1', 'Pages-Retry abkühlen · 2',
    *(f'Release-Core-Regression · core-{n}/4' for n in range(1, 5)),
    *(f'Release-Heavy · {n}' for n in (
        'heavy-browser-state ·', 'heavy-native-map ·', 'heavy-mountain-visual ·',
        'heavy-unified-map · 1/3', 'heavy-unified-map · 2/3', 'heavy-unified-map · 3/3')),
}
STATES = {**{name: 'success' for name in PRODUCT},
          'GitHub-Pages-Artefakt parallel vorbereiten': 'skipped',
          'MID auf GitHub Pages veröffentlichen · Versuch 1': 'skipped',
          'MID auf GitHub Pages veröffentlichen · Versuch 2': 'failure',
          FINAL: 'failure', CATALOG: 'skipped'}


def _step(job, name, conclusion):
    matches = [s for s in job.get('steps', []) if isinstance(s, dict) and s.get('name') == name]
    return (len(matches) == 1 and matches[0].get('status') == 'completed'
            and matches[0].get('conclusion') == conclusion
            and type(matches[0].get('number')) is int and matches[0]['number'] > 0)


def _inventory(data, attempt):
    jobs = data.get('jobs') if isinstance(data, dict) else None
    if not (isinstance(jobs, list) and len(jobs) == data.get('total_count') == 23
            and all(isinstance(j, dict) and type(j.get('id')) is int and j['id'] > 0
                    and j.get('run_id') == RUN and j.get('run_attempt') == attempt
                    and j.get('head_sha') == SOURCE and j.get('status') == 'completed'
                    and isinstance(j.get('name'), str) and isinstance(j.get('steps'), list)
                    for j in jobs)
            and len({j['id'] for j in jobs}) == len({j['name'] for j in jobs}) == 23):
        return None
    by_name = {j['name']: j for j in jobs}
    return by_name if set(by_name) == set(STATES) else None


def verified_mid593_baseline(api, run, job, stable_sha, source_sha, installed):
    """Return repeated-read receipts only for the exact pinned native history."""
    if not (installed and stable_sha == STABLE and source_sha == SOURCE
            and type(run.get('id')) is int and run['id'] == RUN
            and type(run.get('run_attempt')) is int and run['run_attempt'] == 4
            and run.get('status') == 'completed' and run.get('conclusion') == 'failure'
            and run.get('workflow_id') == 315863138 and run.get('path') == WORKFLOW
            and run.get('event') == 'workflow_dispatch' and run.get('head_branch') == 'main'
            and run.get('head_sha') == SOURCE
            and (run.get('repository') or {}).get('full_name') == REPO
            and (run.get('head_repository') or {}).get('full_name') == REPO
            and (run.get('actor') or {}).get('login') == ACTOR
            and (run.get('triggering_actor') or {}).get('login') == 'MeteoMartini'
            and type(job.get('id')) is int and job['id'] == 147826191605
            and type(job.get('run_attempt')) is int and job['run_attempt'] == 3
            and job.get('run_id') == RUN and job.get('head_sha') == SOURCE
            and job.get('name') == PAGE and job.get('status') == 'completed'
            and job.get('conclusion') == 'success'):
        return None
    receipts = []
    def read(path):
        value = api(path)
        receipts.append((path, deepcopy(value)))
        return value
    commit = read('commits/' + STABLE)
    if not (commit.get('sha') == STABLE and len(commit.get('parents', [])) == 1
            and commit['parents'][0].get('sha') == SOURCE):
        return None
    if not ((commit.get('author') or {}).get('login') == ACTOR
            and (commit.get('committer') or {}).get('login') == ACTOR
            and (commit.get('commit') or {}).get('message', '').strip() == 'Install MID v0.9.85.593'):
        return None
    if read(f'contents/{WORKFLOW}?ref={SOURCE}').get('sha') != BLOB:
        return None
    tag = read('git/ref/tags/v0.9.85.593')
    release = read('releases/tags/v0.9.85.593')
    if not (tag.get('ref') == 'refs/tags/v0.9.85.593'
            and tag.get('object', {}).get('type') == 'commit'
            and tag['object'].get('sha') == STABLE
            and release.get('id') == 474362571 and release.get('tag_name') == 'v0.9.85.593'
            and release.get('target_commitish') == STABLE
            and release.get('draft') is False and release.get('prerelease') is False):
        return None
    original = _inventory(read(f'actions/runs/{RUN}/attempts/3/jobs?per_page=100'), 3)
    current = _inventory(read(f'actions/runs/{RUN}/jobs?per_page=100'), 4)
    if original is None or current is None or original[PAGE] != job:
        return None
    if any(original[n].get('conclusion') != outcome for n, outcome in STATES.items()):
        return None
    current_states = {**STATES, FINAL: 'success', CATALOG: 'success'}
    if any(current[n].get('conclusion') != outcome for n, outcome in current_states.items()):
        return None
    if not (current[FINAL]['id'] == 147831854934 and current[CATALOG]['id'] == 147832013968):
        return None
    if not all(_step(original[SIGNER], n, 'success') for n in SIGN_STEPS):
        return None
    for name in PRODUCT:
        if name.startswith(('Release-Core-Regression ·', 'Release-Heavy ·')):
            if not all(_step(original[name], n, 'success') for n in CONSUMER_STEPS):
                return None
    if not (_step(original[PAGE], 'GitHub-Pages-Deployment · Versuch 3', 'success')
            and _step(original[PAGE], 'Pages-Artefakt nur bei Bedarf hochladen · Versuch 3', 'success')
            and _step(current[FINAL], 'Geprüften Release ausschließlich per API-Fast-Forward nach mid-stable promoten', 'success')
            and _step(current[FINAL], 'Finalen Stable-SHA verifizieren und Qualitätsstatus setzen', 'success')
            and _step(current[CATALOG], 'SHA-/Job-/Pages-/Worker-/Tag-Provenienz verifizieren und GitHub Release erzeugen', 'success')):
        return None
    return tuple(receipts)
