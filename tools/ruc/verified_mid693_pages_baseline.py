"""Read-only qualification of ONE published baseline: v0.9.85.693.

GitHub Pages refused deployment attempt 2 of Installer 51839804932 ("Deployment
failed, try again later"); attempt 3 deployed. Because the deployment step has
continue-on-error, the API reports attempt 2 as success while its marker step is
skipped. The general rule rejects that pair as ambiguous and stays unchanged.

This names the one run, all 23 original jobs and the archive of attempt 3, and
applies only while GitHub lists the job of attempt 3 as the active deployment.
It changes no result, authorizes no retry or write and claims no catalogue entry.
"""

RUN = 51839804932
STABLE = 'cc04f95f2e7d88a5f8e767547bb0b1a2ec5259e0'
SOURCE = '0c103506889664fe09c6d3c6f7a8df3fa87b6610'
WORKFLOW = '.github/workflows/install-mid.yml'
BLOB = 'af9cd95a2f5129c87533405a05ff2f97777abeb6'
REPO = 'MeteoMartini/MID'
ACTOR = 'mid-release-bot-meteomartini[bot]'
ARCHIVE = (17869937490, f'github-pages-{RUN}-3',
           'sha256:8952cf6ce39d971be3b4fd3aa10b67f909b4d09d3207e998d4b51a44dcd7bbfd')
PAGES = 'MID auf GitHub Pages veröffentlichen · Versuch '
FINAL = 'Erfolgreichen Pages-/Worker-Release finalisieren'
CATALOG = 'SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'
SIGNER = 'Installer-Build unabhängig prüfen und signieren'
MARKER = 'Erfolgreichen Pages-Versuch markieren'
JOBS = {
    160267716703: ('Release-ZIP prüfen und immutable Snapshot vorbereiten', 'success'),
    160267814779: ('Release-Core, Build, Audit und iOS prüfen', 'success'),
    160268244119: ('Installer-Build unabhängig prüfen und signieren', 'success'),
    160268344324: ('Release-Core-Regression · core-1/4', 'success'),
    160268344345: ('Release-Core-Regression · core-3/4', 'success'),
    160268344362: ('Release-Core-Regression · core-2/4', 'success'),
    160268344363: ('Release-Core-Regression · core-4/4', 'success'),
    160268344371: ('Release-Heavy · heavy-unified-map · 1/3', 'success'),
    160268344374: ('Release-Heavy · heavy-unified-map · 2/3', 'success'),
    160268344385: ('Release-Heavy · heavy-native-map ·', 'success'),
    160268344395: ('Release-Heavy · heavy-mountain-visual ·', 'success'),
    160268344411: ('Release-Heavy · heavy-unified-map · 3/3', 'success'),
    160268344427: ('Release-Heavy · heavy-browser-state ·', 'success'),
    160272968223: ('Vollständig geprüften Release sammeln und committen', 'success'),
    160273173446: ('Geprüften MID-Worker sicher automatisch veröffentlichen', 'success'),
    160273249137: ('Pages-Retry abkühlen · 1', 'success'),
    160273249901: ('GitHub-Pages-Artefakt parallel vorbereiten', 'skipped'),
    160273251066: ('MID auf GitHub Pages veröffentlichen · Versuch 1', 'skipped'),
    160273283882: ('MID auf GitHub Pages veröffentlichen · Versuch 2', 'success'),
    160273398238: ('Pages-Retry abkühlen · 2', 'success'),
    160274589643: ('MID auf GitHub Pages veröffentlichen · Versuch 3', 'success'),
    160274746161: ('Erfolgreichen Pages-/Worker-Release finalisieren', 'success'),
    160274833534: ('SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren', 'failure'),
}
SIGN_STEPS = ('Installer-Originaldaten unabhängig prüfen',
              'Nur verifizierten Installer-Build signieren',
              'Signierten Installer-Buildbeleg übertragen')
CONSUMER_STEPS = ('Signierten Installer-Build vor Regressionen unabhängig prüfen',
                  'Unveränderliche Consumerquittung übertragen')


def _step(job, name, conclusion):
    matches = [s for s in job['steps'] if s.get('name') == name]
    return (len(matches) == 1 and matches[0].get('status') == 'completed'
            and matches[0].get('conclusion') == conclusion)


def verified_mid693_baseline(api, run, job, stable_sha, source_sha, installed):
    """Return the exact job inventory as a receipt for the caller, or None."""
    if not (installed and stable_sha == STABLE and source_sha == SOURCE
            and run.get('id') == RUN and run.get('run_attempt') == 1
            and run.get('status') == 'completed' and run.get('conclusion') == 'failure'
            and run.get('workflow_id') == 315863138 and run.get('path') == WORKFLOW
            and run.get('event') == 'workflow_dispatch' and run.get('head_branch') == 'main'
            and run.get('head_sha') == SOURCE
            and (run.get('repository') or {}).get('full_name') == REPO
            and (run.get('head_repository') or {}).get('full_name') == REPO
            and (run.get('actor') or {}).get('login') == ACTOR
            and (run.get('triggering_actor') or {}).get('login') == ACTOR):
        return None
    commit = api('commits/' + STABLE)
    if not (commit.get('sha') == STABLE and [p.get('sha') for p in commit.get('parents') or []] == [SOURCE]
            and (commit.get('author') or {}).get('login') == ACTOR
            and (commit.get('committer') or {}).get('login') == ACTOR
            and (commit.get('commit') or {}).get('message', '').strip() == 'Install MID v0.9.85.693'
            and api(f'contents/{WORKFLOW}?ref={SOURCE}').get('sha') == BLOB):
        return None
    path = f'actions/runs/{RUN}/attempts/1/jobs?per_page=100'
    inventory = api(path)
    jobs = inventory.get('jobs')
    if not (isinstance(jobs, list) and len(jobs) == inventory.get('total_count') == len(JOBS)
            and all(isinstance(j, dict) and j.get('run_id') == RUN and j.get('run_attempt') == 1
                    and j.get('head_sha') == SOURCE and j.get('status') == 'completed'
                    and isinstance(j.get('steps'), list) for j in jobs)
            and {j.get('id'): (j.get('name'), j.get('conclusion')) for j in jobs} == JOBS):
        return None
    by_name = {j['name']: j for j in jobs}
    page = by_name[PAGES + '3']
    if not (all(job.get(k) == page.get(k) for k in ('id', 'name', 'run_id', 'run_attempt', 'head_sha', 'conclusion', 'steps'))
            # Attempt 2 kept its original contradictory pair; attempt 3 alone is marked as deployed.
            and _step(by_name[PAGES + '2'], 'GitHub-Pages-Deployment · Versuch 2', 'success')
            and _step(by_name[PAGES + '2'], MARKER, 'skipped')
            and _step(page, 'GitHub-Pages-Deployment · Versuch 3', 'success')
            and _step(page, MARKER, 'success')
            and _step(page, 'Pages-Artefakt nur bei Bedarf hochladen · Versuch 3', 'success')
            and all(_step(by_name[SIGNER], name, 'success') for name in SIGN_STEPS)
            and all(_step(j, name, 'success') for j in jobs for name in CONSUMER_STEPS
                    if j['name'].startswith(('Release-Core-Regression ·', 'Release-Heavy ·')))
            and _step(by_name[FINAL], 'Geprüften Release ausschließlich per API-Fast-Forward nach mid-stable promoten', 'success')
            and _step(by_name[FINAL], 'Finalen Stable-SHA verifizieren und Qualitätsstatus setzen', 'success')
            and _step(by_name[CATALOG], 'SHA-/Job-/Pages-/Worker-/Tag-Provenienz verifizieren und GitHub Release erzeugen', 'failure')):
        return None
    return path, inventory


def is_mid693_archive(archive):
    return (archive.get('id'), archive.get('name'), archive.get('digest')) == ARCHIVE
