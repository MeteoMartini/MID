"""Original REST fields of Installer 51839804932; replayed, never live."""
import json
import unittest
from copy import deepcopy
from pathlib import Path
from unittest.mock import patch
from verified_mid693_pages_baseline import ARCHIVE, BLOB, CATALOG, FINAL, MARKER, PAGES, RUN, SIGNER, SOURCE, STABLE, WORKFLOW
from resolve_fast_pages_base import resolve_installer_pages

MAIN = 'd' * 40
JOBS = f'actions/runs/{RUN}/attempts/1/jobs?per_page=100'


class Mid693BaselineTest(unittest.TestCase):
    def setUp(self):
        f = json.loads((Path(__file__).parent/'fixtures/mid693-published-baseline.json').read_text())
        page = next(j for j in f['jobs']['jobs'] if j['name'] == PAGES + '3')
        self.data = {
            'git/ref/heads/main': {'object': {'sha': MAIN}},
            'git/ref/heads/mid-stable': {'object': {'sha': STABLE}},
            f'compare/{STABLE}...{MAIN}': {'status': 'ahead', 'merge_base_commit': {'sha': STABLE}, 'base_commit': {'sha': STABLE}},
            'git/commits/' + STABLE: {'sha': STABLE, 'message': 'Install MID v0.9.85.693', 'parents': [{'sha': SOURCE}]},
            'commits/' + STABLE: f['commit'],
            'deployments?environment=github-pages&per_page=30': [{'id': 1, 'environment': 'github-pages', 'sha': SOURCE}],
            'deployments/1/statuses?per_page=1': [{'state': 'success', 'log_url': f"https://github.com/MeteoMartini/MID/actions/runs/{RUN}/job/{page['id']}"}],
            f'actions/runs/{RUN}': f['run'], f"actions/jobs/{page['id']}": page, JOBS: f['jobs'],
            f'contents/{WORKFLOW}?ref={SOURCE}': {'sha': BLOB},
            f'actions/runs/{RUN}/artifacts?per_page=100': f['artifacts'],
        }

    def resolve(self, api=None):
        return resolve_installer_pages(STABLE, api or (lambda p: deepcopy(self.data[p])), pending_release=MAIN)

    def job(self, name):
        return next(j for j in self.data[JOBS]['jobs'] if j['name'] == name)

    def step(self, job, name):
        return next(s for s in self.job(job)['steps'] if s['name'] == name)

    def test_exact_run_and_archive(self):
        result = self.resolve()
        self.assertEqual((result['artifact_id'], result['artifact_digest']), (ARCHIVE[0], ARCHIVE[2]))
        self.assertEqual((result['source_sha'], result['stable_sha']), (SOURCE, STABLE))

    def test_general_rule_still_rejects_this_run(self):
        with patch('resolve_fast_pages_base.verified_mid693_baseline', return_value=None):
            with self.assertRaisesRegex(ValueError, 'Pages deployment job or installer attempt does not match'):
                self.resolve()

    def test_only_the_active_deployment_of_attempt_3_counts(self):
        masked = self.job(PAGES + '2')
        self.data[f"actions/jobs/{masked['id']}"] = masked
        self.data['deployments/1/statuses?per_page=1'][0]['log_url'] = f"https://github.com/MeteoMartini/MID/actions/runs/{RUN}/job/{masked['id']}"
        with self.assertRaisesRegex(ValueError, 'Pages deployment job or installer attempt does not match'):
            self.resolve()

    def test_archive_is_exact(self):
        for key, value in (('id', 1), ('digest', 'sha256:' + 'c' * 64), ('expired', True)):
            with self.subTest(key=key):
                self.setUp()
                archive = next(a for a in self.data[f'actions/runs/{RUN}/artifacts?per_page=100']['artifacts'] if a['id'] == ARCHIVE[0])
                archive[key] = value
                with self.assertRaises(ValueError):
                    self.resolve()

    def test_scope_is_exact(self):
        run = f'actions/runs/{RUN}'
        for path, key, value in ((run, 'run_attempt', 2), (run, 'conclusion', 'cancelled'), (run, 'event', 'push'), (run, 'workflow_id', 1),
                                 (run, 'actor', {'login': 'MeteoMartini'}), (run, 'triggering_actor', {'login': 'MeteoMartini'}),
                                 (f'contents/{WORKFLOW}?ref={SOURCE}', 'sha', 'f' * 40), ('commits/' + STABLE, 'committer', {'login': 'x'}),
                                 ('commits/' + STABLE, 'parents', [{'sha': 'f' * 40}])):
            with self.subTest(path=path, key=key):
                self.setUp()
                self.data[path][key] = value
                with self.assertRaises(ValueError):
                    self.resolve()

    def test_every_original_job_is_pinned(self):
        for job in deepcopy(self.data[JOBS]['jobs']):
            for key, value in (('conclusion', 'cancelled'), ('id', 1), ('name', 'x'), ('run_attempt', 2)):
                with self.subTest(job=job['name'], key=key):
                    self.setUp()
                    self.job(job['name'])[key] = value
                    with self.assertRaises(ValueError):
                        self.resolve()

    def test_evidence_steps_are_exact(self):
        cases = [(PAGES + '2', 'GitHub-Pages-Deployment · Versuch 2', 'failure'), (PAGES + '2', MARKER, 'success'),
                 (PAGES + '3', 'GitHub-Pages-Deployment · Versuch 3', 'skipped'), (PAGES + '3', MARKER, 'skipped'),
                 (SIGNER, 'Nur verifizierten Installer-Build signieren', 'skipped'),
                 ('Release-Core-Regression · core-2/4', 'Unveränderliche Consumerquittung übertragen', 'skipped'),
                 ('Release-Heavy · heavy-native-map ·', 'Signierten Installer-Build vor Regressionen unabhängig prüfen', 'skipped'),
                 (FINAL, 'Finalen Stable-SHA verifizieren und Qualitätsstatus setzen', 'skipped'),
                 (CATALOG, 'SHA-/Job-/Pages-/Worker-/Tag-Provenienz verifizieren und GitHub Release erzeugen', 'success')]
        for job, step, value in cases:
            with self.subTest(job=job, step=step):
                self.setUp()
                self.step(job, step)['conclusion'] = value
                with self.assertRaises(ValueError):
                    self.resolve()

    def test_evidence_change_during_the_scan_is_rejected(self):
        reads = []

        def api(path):
            value = deepcopy(self.data[path])
            if path == JOBS and reads.append(path) is None and len(reads) > 1:
                value['jobs'][0]['steps'] = []
            return value
        with self.assertRaisesRegex(ValueError, 'changed during scan'):
            self.resolve(api)


if __name__ == '__main__':
    unittest.main()
