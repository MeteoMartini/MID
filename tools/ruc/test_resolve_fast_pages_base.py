import io
import hashlib
import tarfile
import json
import os
import unittest
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import install_fast_pages
from verify_fast_pages_publish import verify_delivery

from resolve_fast_pages_base import (REPOSITORY, resolve_installer_pages,
                                     CATALOG_ONLY_INSTALLER_WORKFLOW_SHAS,
                                     CATALOG_SIGNER_JOB, CATALOG_SIGNER_STEPS,
                                     marked_catalog_pages_attempt,
                                     verified_catalog_only_installer)

STABLE = 'a' * 40
SOURCE = 'b' * 40
DIGEST = 'sha256:' + 'c' * 64


class PublishedFinalizerReadbackTest(unittest.TestCase):
    """Original REST evidence; deployment wrapper is synthetic, never live proof."""
    stable = '8eb5b614beaa4e46a5260aaa1e663b7e8dc1f385'
    source = '1312e2ab79352195700b28b01fcc636b00f60f2b'
    pending = 'ee8209f4f20d2f431ba4f0dc1e77dc2504a55540'
    run_id = 52237425263
    page = 161544013214
    jobs = 'actions/runs/52237425263/attempts/1/jobs?per_page=100'

    def setUp(self):
        root = Path(__file__).parent / 'fixtures'
        self.data = json.loads((root / 'mid202612281-published-baseline.json').read_text())
        self.log = (root / 'mid202612281-finalizer.log').read_text()
        page = next(j for j in self.data[self.jobs]['jobs'] if j['id'] == self.page)
        self.data.update({
            'git/ref/heads/main': {'object': {'sha': self.pending}},
            'git/ref/heads/mid-stable': {'object': {'sha': self.stable}},
            f'compare/{self.stable}...{self.pending}': {'status': 'ahead', 'base_commit': {'sha': self.stable}, 'merge_base_commit': {'sha': self.stable}},
            'git/commits/' + self.stable: json.loads((root / 'mid202612281-stable.json').read_text()),
            'deployments?environment=github-pages&per_page=30': [{'id': 1, 'environment': 'github-pages', 'sha': self.source}],
            'deployments/1/statuses?per_page=1': [{'state': 'success', 'log_url': f'https://github.com/{REPOSITORY}/actions/runs/{self.run_id}/job/{self.page}'}],
            f'actions/jobs/{self.page}': page,
            f'contents/.github/workflows/install-mid.yml?ref={self.source}': {'sha': '6f77e77abc21cdae52cba4e5836bb6e524c80a02'},
        })

    def resolve(self, api=None, public=lambda identity: True):
        with patch('resolve_fast_pages_base.gh_job_log', return_value=self.log, create=True):
            return resolve_installer_pages(self.stable, api or (lambda path: deepcopy(self.data[path])),
                                           pending_release=self.pending, verify_inactive=public)

    def test_exact_published_original_after_finalizer_readback_failure(self):
        calls = []
        proof = self.resolve(public=lambda identity: calls.append(identity) or True)
        self.assertEqual((proof['artifact_id'], proof['artifact_digest']),
                         (18026404521, 'sha256:c4a435923355ab578ef7fceaf4abb7ff86214c4b73caecb18f8351a1ab0b4e09'))
        self.assertEqual(proof['source_sha'], self.source)
        self.assertEqual(len(calls), 1)

    def test_published_finalizer_requires_digest_checked_public_archive_proof(self):
        for callback in (None, lambda identity: False):
            with self.subTest(callback=callback), self.assertRaisesRegex(ValueError, 'public site'):
                self.resolve(public=callback)

    def installer_public_archive(self, scratch, *, missing=None, ruc=False):
        archive = scratch / 'artifact.tar'
        with tarfile.open(archive, 'w') as tar:
            for name in ('mid-build-identity.json', 'version.json', 'index.html'):
                if name == missing:
                    continue
                member = tarfile.TarInfo('./' + name)
                member.size = len(b'published')
                tar.addfile(member, io.BytesIO(b'published'))
            if ruc:
                member = tarfile.TarInfo('./ruc/latest.json')
                member.size = 4
                tar.addfile(member, io.BytesIO(b'data'))
        return archive

    def installer_public_check(self, scratch, archive, *, authority=True, mismatch=None, status='200', supplied_scratch=True):
        calls = []

        def response(command, **kwargs):
            if command[:4] == ['gh', 'api', '--method', 'GET']:
                path = command[-1].removeprefix('repos/MeteoMartini/MID/')
                return type('Response', (), {'stdout': json.dumps(self.data[path])})()
            name = command[-1].removeprefix('https://www.midwx.app/').split('?', 1)[0]
            calls.append(name)
            if name not in ('mid-build-identity.json', 'version.json', 'index.html'):
                raise AssertionError('independent data must use its own admission, not an app archive')
            Path(command[command.index('--output') + 1]).write_bytes(
                b'changed' if name == mismatch else b'published')
            return type('Response', (), {'stdout': status if name == mismatch else '200'})()

        with (patch.object(install_fast_pages, 'gh_api', side_effect=lambda path: deepcopy(self.data[path])),
              patch('resolve_fast_pages_base.gh_job_log', return_value=self.log),
              patch.object(install_fast_pages, 'independent_authority',
                           return_value={'activationQualified': True} if authority else None),
              patch.object(install_fast_pages, 'download_pages', return_value=archive),
              patch.object(install_fast_pages.subprocess, 'run', side_effect=response)):
            result = install_fast_pages.active_pages(self.pending, scratch if supplied_scratch else None)
        return result, calls

    def test_qualified_independent_installer_authenticates_web_only_original(self):
        # A compulsory app ruc/latest.json rejects the real .1 web-only layout.
        for supplied in (True, False):
            with self.subTest(scratch=supplied), TemporaryDirectory() as directory:
                scratch = Path(directory)
                proof, calls = self.installer_public_check(
                    scratch, self.installer_public_archive(scratch), supplied_scratch=supplied)
                self.assertEqual(proof['artifact_id'], 18026404521)
                self.assertEqual(calls, ['mid-build-identity.json', 'version.json', 'index.html'])

    def test_independent_web_proof_still_rejects_missing_changed_or_forbidden_web(self):
        for name in ('mid-build-identity.json', 'version.json', 'index.html'):
            for variant in ('missing', 'changed', '403'):
                with self.subTest(path=name, variant=variant), TemporaryDirectory() as directory:
                    scratch = Path(directory)
                    archive = self.installer_public_archive(scratch, missing=name if variant == 'missing' else None)
                    with self.assertRaises(ValueError):
                        self.installer_public_check(scratch, archive,
                            mismatch=name if variant in ('changed', '403') else None,
                            status='403' if variant == '403' else '200')

    def test_web_only_admission_requires_qualified_authority_and_no_app_data(self):
        for authority, ruc in ((False, False), (True, True)):
            with self.subTest(authority=authority, ruc=ruc), TemporaryDirectory() as directory:
                scratch = Path(directory)
                with self.assertRaises(ValueError):
                    self.installer_public_check(scratch,
                        self.installer_public_archive(scratch, ruc=ruc), authority=authority)

    def test_published_finalizer_pins_every_job_and_ordered_step(self):
        original = deepcopy(self.data)
        for index, job in enumerate(original[self.jobs]['jobs']):
            mutations = [(key, value) for key, value in
                         [('id', 1), ('run_id', 1), ('run_attempt', 2), ('head_sha', 'a' * 40),
                          ('status', 'in_progress'), ('name', 'unknown'), ('conclusion', 'cancelled'), ('steps', [] if job['steps'] else [{'number': 1, 'name': 'foreign', 'status': 'completed', 'conclusion': 'success'}])]]
            for key, value in mutations:
                with self.subTest(job=job['id'], key=key):
                    self.data = deepcopy(original)
                    self.data[self.jobs]['jobs'][index][key] = value
                    with self.assertRaises(ValueError):
                        self.resolve()
            for step_index, step in enumerate(job['steps']):
                with self.subTest(job=job['id'], step=step['number']):
                    self.data = deepcopy(original)
                    self.data[self.jobs]['jobs'][index]['steps'][step_index]['conclusion'] = 'cancelled'
                    with self.assertRaises(ValueError):
                        self.resolve()

    def test_published_finalizer_signature_claim_archive_and_run_are_exact(self):
        cases = []
        for path, value in self.data.items():
            if path.startswith('git/ref/tags/mid-cd-claims/'):
                cases.append((path, 'object', {'type': 'commit', 'sha': 'a' * 40}))
            elif path.startswith('commits/') and path != 'commits/' + self.stable:
                cases.extend([(path, 'parents', [{'sha': 'a' * 40}]), (path, 'files', []),
                              (path, 'commit', {'verification': {'verified': False, 'reason': 'unsigned'}}),
                              (path, 'author', {'login': 'MeteoMartini', 'id': 75040651, 'type': 'User'})])
        run = f'actions/runs/{self.run_id}'
        cases.extend((run, key, value) for key, value in [('event', 'push'), ('workflow_id', 1), ('run_attempt', 2),
                     ('actor', {'login': 'MeteoMartini'}), ('repository', {'full_name': 'foreign/MID'}), ('conclusion', 'success')])
        cases.extend([('commits/' + self.stable, 'parents', [{'sha': 'b' * 40}]),
                      (f'contents/.github/workflows/install-mid.yml?ref={self.source}', 'sha', 'f' * 40)])
        original = deepcopy(self.data)
        for path, key, value in cases:
            with self.subTest(path=path, key=key):
                self.data = deepcopy(original)
                self.data[path][key] = value
                with self.assertRaises(ValueError):
                    self.resolve()
        for key, value in [('id', 1), ('digest', 'sha256:' + 'f' * 64), ('expired', True)]:
            with self.subTest(archive=key):
                self.data = deepcopy(original)
                archive = next(a for a in self.data[f'actions/runs/{self.run_id}/artifacts?per_page=100']['artifacts']
                               if a['id'] == 18026404521)
                archive[key] = value
                with self.assertRaises(ValueError):
                    self.resolve()

    def test_published_finalizer_log_must_be_original_unique_ordered_and_stable(self):
        original = self.log
        for log in ('', original * 2, '\n'.join(reversed(original.splitlines())), original.replace('ee4f96f7', 'ffffffff')):
            with self.subTest(log=log[:45]), self.assertRaisesRegex(ValueError, 'original log'):
                self.log = log
                self.resolve()
        self.log = original
        with patch('resolve_fast_pages_base.gh_job_log', side_effect=[original, original + 'drift']):
            with self.assertRaisesRegex(ValueError, 'changed during public proof'):
                resolve_installer_pages(self.stable, lambda path: deepcopy(self.data[path]),
                                        pending_release=self.pending, verify_inactive=lambda identity: True)

    def test_published_finalizer_reobserves_all_original_evidence_after_public_proof(self):
        original = deepcopy(self.data)
        paths = [self.jobs, 'commits/' + self.stable, f'actions/runs/{self.run_id}',
                 f'actions/jobs/{self.page}', f'actions/runs/{self.run_id}/artifacts?per_page=100',
                 *[p for p in self.data if p.startswith('git/ref/tags/mid-cd-claims/') or p.startswith('commits/')]]
        for path in set(paths):
            with self.subTest(path=path):
                self.data = deepcopy(original)

                def public(identity):
                    self.data[path]['drift'] = True
                    return True

                with self.assertRaisesRegex(ValueError, 'changed during public proof'):
                    self.resolve(public=public)

    def test_published_finalizer_rechecks_refs_after_public_bytes(self):
        for branch in ('main', 'mid-stable'):
            with self.subTest(branch=branch):
                self.setUp()

                def public(identity):
                    self.data['git/ref/heads/' + branch]['object']['sha'] = 'f' * 40
                    return True

                with self.assertRaisesRegex(ValueError, 'lineage changed'):
                    self.resolve(public=public)

    def test_original_job_log_uses_fresh_readonly_endpoint_twice(self):
        from resolve_fast_pages_base import gh_job_log
        from types import SimpleNamespace
        from subprocess import CalledProcessError
        payloads = [b'\x1b[36;1mfirst\x1b[0m', b'\x1b[36;1msecond\x1b[0m']

        def guarded_cli(args, **kwargs):
            # Characterized with the runner's real gh 2.106.0 and original log:
            # non-JSON escape bytes are refused even when stdout is a pipe.
            self.assertTrue(kwargs['capture_output'])
            self.assertTrue(kwargs['check'])
            if '--allow-escape-sequences' not in args:
                raise CalledProcessError(1, args, stderr=b'the response contains terminal escape sequences')
            return SimpleNamespace(stdout=payloads.pop(0))

        with patch('resolve_fast_pages_base.subprocess.run', side_effect=guarded_cli) as run:
            self.assertEqual(gh_job_log(52237425263, 161544222258), '\x1b[36;1mfirst\x1b[0m')
            self.assertEqual(gh_job_log(52237425263, 161544222258), '\x1b[36;1msecond\x1b[0m')
        for call in run.call_args_list:
            self.assertEqual(call.args[0], ['gh', 'api', '--method', 'GET', '--allow-escape-sequences',
                'repos/MeteoMartini/MID/actions/jobs/161544222258/logs'])


class InstallerPagesResolverTest(unittest.TestCase):
    def setUp(self):
        self.manifest = {
            'git/ref/heads/main': {'object': {'sha': STABLE}},
            'git/ref/heads/mid-stable': {'object': {'sha': STABLE}},
            'git/commits/' + STABLE: {
                'sha': STABLE, 'message': 'Install MID v0.9.85.496', 'parents': [{'sha': SOURCE}],
            },
            'deployments?environment=github-pages&per_page=30': [
                {'id': 1, 'environment': 'github-pages', 'sha': SOURCE},
            ],
            'deployments/1/statuses?per_page=1': [
                {'state': 'success', 'log_url': f'https://github.com/{REPOSITORY}/actions/runs/2/job/3'},
            ],
            'actions/runs/2': {'id': 2, 'conclusion': 'success', 'path': '.github/workflows/install-mid.yml',
                               'head_sha': SOURCE, 'head_branch': 'main', 'run_attempt': 1,
                               'head_repository': {'full_name': REPOSITORY}},
            'actions/jobs/3': {'name': 'MID auf GitHub Pages veröffentlichen · Versuch 1', 'id': 3, 'run_id': 2, 'head_sha': SOURCE, 'run_attempt': 1, 'conclusion': 'success',
                               'steps': [{'name': 'GitHub-Pages-Deployment · Versuch 1', 'conclusion': 'success'}]},
            'actions/runs/2/artifacts?per_page=100': {'total_count': 1, 'artifacts': [
                {'id': 4, 'name': 'github-pages-2-1', 'digest': DIGEST, 'expired': False},
            ]},
        }

    def resolve(self):
        return resolve_installer_pages(STABLE, self.manifest.__getitem__)

    def paginated_history(self):
        path = 'deployments?environment=github-pages&per_page=30'
        self.manifest[path + '&page=2'] = self.manifest[path]
        self.manifest[path] = [
            {'id': ident, 'environment': 'github-pages', 'sha': STABLE}
            for ident in range(61, 31, -1)
        ]
        for item in self.manifest[path]:
            self.manifest[f"deployments/{item['id']}/statuses?per_page=1"] = [
                {'state': 'failure'},
            ]
        return path

    def test_finds_actual_stable_site_on_second_page(self):
        self.paginated_history()
        self.assertEqual(self.resolve()['artifact_id'], 4)

    def test_authenticated_nonpublication_cannot_hide_second_page(self):
        pending = self.nonpublishing_fixture()
        path = self.paginated_history()
        self.manifest[path][0] = self.manifest[path + '&page=2'].pop(0)
        proof = resolve_installer_pages(STABLE, self.manifest.__getitem__,
                                        pending_release=pending)
        self.assertEqual(proof['deployment_id'], 1)

    def test_bounded_history_stops_after_four_full_pages(self):
        path = self.paginated_history()
        for page in range(2, 5):
            batch = [
                {'id': page * 100 + i, 'environment': 'github-pages', 'sha': STABLE}
                for i in range(30)
            ]
            self.manifest[f'{path}&page={page}'] = batch
            for item in batch:
                self.manifest[f"deployments/{item['id']}/statuses?per_page=1"] = [
                    {'state': 'failure'},
                ]
        with self.assertRaisesRegex(ValueError, 'history scan limit reached'):
            self.resolve()

    def test_duplicate_deployments_fail_closed(self):
        path = self.paginated_history()
        self.manifest[path + '&page=2'].insert(0, self.manifest[path][-1])
        with self.assertRaisesRegex(ValueError, 'duplicate ID'):
            self.resolve()

    def test_foreign_success_on_second_page_is_not_bypassed(self):
        path = self.paginated_history()
        self.manifest[path + '&page=2'].insert(
            0, {'id': 9, 'environment': 'github-pages', 'sha': 'e' * 40})
        self.manifest['deployments/9/statuses?per_page=1'] = [{'state': 'success'}]
        with self.assertRaisesRegex(ValueError, 'not on Stable source'):
            self.resolve()

    def test_history_drift_during_paginated_read_fails_closed(self):
        path = self.paginated_history()
        reads = 0

        def api(key):
            nonlocal reads
            if key == path:
                reads += 1
                if reads > 1:
                    return self.manifest[key][1:]
            return self.manifest[key]

        with self.assertRaisesRegex(ValueError, 'history changed during scan'):
            resolve_installer_pages(STABLE, api)

    def test_selects_only_the_deployed_archive(self):
        proof = self.resolve()
        self.assertEqual(proof['artifact_id'], 4)
        self.assertEqual(proof['artifact_digest'], DIGEST)

    def running_job_fixture(self, job_key, path, job_name):
        self.manifest['deployments?environment=github-pages&per_page=30'].insert(
            0, {'id': 5, 'environment': 'github-pages', 'sha': STABLE})
        self.manifest['deployments/5/statuses?per_page=1'] = [{
            'state': 'in_progress',
            'log_url': f'https://github.com/{REPOSITORY}/actions/runs/6/job/7',
        }]
        self.manifest['actions/runs/6'] = {
            'id': 6, 'path': path, 'head_branch': 'main', 'head_sha': STABLE,
            'head_repository': {'full_name': REPOSITORY}, 'run_attempt': 2,
            'status': 'in_progress',
        }
        self.manifest['actions/runs/6/attempts/2/jobs?per_page=100'] = {
            'total_count': 1, 'jobs': [{
                'id': 7, 'name': job_name, 'run_id': 6, 'run_attempt': 2,
                'head_sha': STABLE, 'status': 'in_progress',
            }],
        }
        return {
            'GITHUB_ACTIONS': 'true', 'GITHUB_REPOSITORY': REPOSITORY,
            'GITHUB_WORKFLOW_REF': f'{REPOSITORY}/{path}@refs/heads/main',
            'GITHUB_JOB': job_key, 'GITHUB_RUN_ID': '6', 'GITHUB_RUN_ATTEMPT': '2',
            'GITHUB_SHA': STABLE,
        }

    def test_running_installer_and_ruc_publishers_resolve_previous_artifact(self):
        installer = '.github/workflows/install-mid.yml'
        ruc = '.github/workflows/mid-ruc-preprocess.yml'
        for key, path, name in (
            ('deploy_pages_2', installer, 'MID auf GitHub Pages veröffentlichen · Versuch 2'),
            ('deploy_pages_3', installer, 'MID auf GitHub Pages veröffentlichen · Versuch 3'),
            ('publish', ruc, 'MID + RUC kostenfrei auf GitHub Pages veröffentlichen'),
            ('publish_fast', ruc, 'Unabhängige Fast Lane geschützt auf Pages veröffentlichen'),
        ):
            with self.subTest(job=key):
                self.setUp()
                env = self.running_job_fixture(key, path, name)
                proof = resolve_installer_pages(STABLE, self.manifest.__getitem__, environment=env)
                self.assertEqual(proof['artifact_id'], 4)

    def test_installer_entry_point_passes_running_job_context(self):
        env = self.running_job_fixture('deploy_pages_2', '.github/workflows/install-mid.yml',
                                       'MID auf GitHub Pages veröffentlichen · Versuch 2')
        with (patch.dict(os.environ, env, clear=True),
              patch.object(install_fast_pages, 'gh_api', self.manifest.__getitem__),
              patch('resolve_fast_pages_base.subprocess.run') as gh):
            gh.side_effect = lambda args, **kwargs: type('Result', (), {
                'stdout': install_fast_pages.json.dumps(self.manifest[args[-1].split(REPOSITORY + '/', 1)[1]])
            })()
            self.assertEqual(install_fast_pages.active_pages(STABLE)['artifact_id'], 4)

    def test_fast_seal_verifier_resolves_baseline_in_publisher_environment(self):
        env = self.running_job_fixture('publish_fast', '.github/workflows/mid-ruc-preprocess.yml',
                                       'Unabhängige Fast Lane geschützt auf Pages veröffentlichen')
        baseline = resolve_installer_pages(STABLE, self.manifest.__getitem__, environment=env)
        with TemporaryDirectory() as temp, patch.dict(os.environ, env, clear=True):
            bundle = Path(temp)
            (bundle / 'pages-base.json').write_text(json.dumps(baseline), encoding='utf-8')
            with self.assertRaisesRegex(FileNotFoundError, 'fast-delivery-proof.json'):
                verify_delivery(bundle, bundle, STABLE, api=self.manifest.__getitem__)

    def test_running_publisher_does_not_ignore_foreign_or_ambiguous_deployment(self):
        for url in ('runs/6', 'runs/6/job/8', 'runs/9/job/7'):
            with self.subTest(url=url):
                self.setUp()
                env = self.running_job_fixture('deploy_pages_2', '.github/workflows/install-mid.yml',
                                               'MID auf GitHub Pages veröffentlichen · Versuch 2')
                self.manifest['deployments/5/statuses?per_page=1'][0]['log_url'] = (
                    f'https://github.com/{REPOSITORY}/actions/{url}')
                with self.assertRaisesRegex(ValueError, 'safe terminal state'):
                    resolve_installer_pages(STABLE, self.manifest.__getitem__, environment=env)

    def test_prepare_job_does_not_ignore_pending_deployment(self):
        env = self.running_job_fixture('prepare_fast', '.github/workflows/mid-ruc-preprocess.yml',
                                       'Aktuelle Stable-Site und geprüfte Fast Lane für Pages vorbereiten')
        with self.assertRaisesRegex(ValueError, 'safe terminal state'):
            resolve_installer_pages(STABLE, self.manifest.__getitem__, environment=env)

    def test_running_publisher_rejects_stale_attempt_and_duplicate_job(self):
        env = self.running_job_fixture('deploy_pages_2', '.github/workflows/install-mid.yml',
                                       'MID auf GitHub Pages veröffentlichen · Versuch 2')
        inv = self.manifest['actions/runs/6/attempts/2/jobs?per_page=100']
        inv['jobs'][0]['run_attempt'] = 1
        with self.assertRaisesRegex(ValueError, 'untrusted running Pages job'):
            resolve_installer_pages(STABLE, self.manifest.__getitem__, environment=env)
        inv['jobs'][0]['run_attempt'] = 2
        inv['jobs'].append({**inv['jobs'][0], 'id': 8})
        inv['total_count'] = 2
        with self.assertRaisesRegex(ValueError, 'missing or ambiguous running Pages job'):
            resolve_installer_pages(STABLE, self.manifest.__getitem__, environment=env)

    def test_full_history_page_accepts_newest_success(self):
        history = self.manifest['deployments?environment=github-pages&per_page=30']
        history.extend({'id': i, 'environment': 'github-pages', 'sha': SOURCE}
                       for i in range(2, 31))
        self.assertEqual(self.resolve()['artifact_id'], 4)

    def test_full_history_page_without_success_fails_closed(self):
        self.manifest['deployments?environment=github-pages&per_page=30&page=2'] = []
        history = self.manifest['deployments?environment=github-pages&per_page=30']
        history.extend({'id': i, 'environment': 'github-pages', 'sha': SOURCE}
                       for i in range(2, 31))
        for deployment in history:
            self.manifest[f"deployments/{deployment['id']}/statuses?per_page=1"] = [
                {'state': 'failure'}]
        with self.assertRaisesRegex(ValueError, 'latest Pages deployment is not successful'):
            self.resolve()

    def no_op_fixture(self):
        self.manifest['git/commits/' + STABLE]['message'] = 'Prepare MID agent release from PR #948'
        self.manifest['commits/' + STABLE] = {
            'sha': STABLE,
            'author': {'login': 'mid-release-bot-meteomartini[bot]'},
            'committer': {'login': 'mid-release-bot-meteomartini[bot]'},
            'parents': [{'sha': SOURCE}],
            'files': [{'filename': 'MID-professional-replacement.zip', 'status': 'added'}],
        }
        self.manifest['deployments?environment=github-pages&per_page=30'][0]['sha'] = STABLE
        self.manifest['actions/runs/2']['head_sha'] = STABLE
        self.manifest['actions/jobs/3']['head_sha'] = STABLE

    def test_authenticated_bot_zip_noop_installer_resolves_deployed_site(self):
        self.no_op_fixture()
        proof = self.resolve()
        self.assertEqual(proof['source_sha'], STABLE)
        self.assertEqual(proof['stable_sha'], STABLE)
        self.assertEqual(proof['artifact_id'], 4)

    def test_noop_must_be_bot_authored_only_zip_not_a_synthetic_promotion(self):
        self.no_op_fixture()
        commit = self.manifest['commits/' + STABLE]
        commit['author']['login'] = 'untrusted-author'
        with self.assertRaisesRegex(ValueError, 'untrusted installer no-op'):
            self.resolve()
        commit['author']['login'] = 'mid-release-bot-meteomartini[bot]'
        commit['files'][0]['filename'] = 'worker.js'
        with self.assertRaisesRegex(ValueError, 'untrusted installer no-op'):
            self.resolve()

    def test_bot_zip_noop_still_requires_real_successful_installer_pages_job(self):
        self.no_op_fixture()
        self.manifest['actions/runs/2']['conclusion'] = 'failure'
        with self.assertRaisesRegex(ValueError, 'Pages deployment job'):
            self.resolve()
        self.manifest['actions/runs/2']['conclusion'] = 'success'
        self.manifest['actions/jobs/3']['head_sha'] = SOURCE
        with self.assertRaisesRegex(ValueError, 'untrusted Pages workflow'):
            self.resolve()

    def test_noop_null_actor_and_null_file_inventory_rejected_without_traceback(self):
        self.no_op_fixture()
        commit = self.manifest['commits/' + STABLE]
        commit['author'] = None
        with self.assertRaisesRegex(ValueError, 'untrusted installer no-op'):
            self.resolve()
        commit['author'] = {'login': 'mid-release-bot-meteomartini[bot]'}
        commit['files'] = None
        with self.assertRaisesRegex(ValueError, 'untrusted installer no-op'):
            self.resolve()

    def test_verified_noop_zip_can_underpin_later_fast_publication(self):
        self.no_op_fixture()
        self.fast_fixture()
        result = self.resolve()
        self.assertEqual(result['source_sha'], STABLE)
        self.assertEqual(result['artifact_digest'], DIGEST)

    def test_noop_style_commit_without_verified_zip_lineage_is_rejected(self):
        self.no_op_fixture()
        self.manifest['commits/' + STABLE]['files'] = [
            {'filename': 'worker.js', 'status': 'modified'}]
        with self.assertRaisesRegex(ValueError, 'untrusted installer no-op ZIP identity'):
            self.resolve()

    def run_level_fixture(self):
        self.manifest['deployments/1/statuses?per_page=1'][0]['log_url'] = (
            f'https://github.com/{REPOSITORY}/actions/runs/2')
        self.manifest['actions/runs/2/jobs?per_page=100'] = {
            'total_count': 1, 'jobs': [self.manifest['actions/jobs/3']]}

    def test_run_level_pages_deployment_is_accepted_with_one_verified_job(self):
        self.run_level_fixture()
        proof = self.resolve()
        self.assertEqual(proof['artifact_id'], 4)
        self.assertEqual(proof['artifact_digest'], DIGEST)

    def test_run_level_job_must_have_original_sha_and_deploy_step(self):
        self.run_level_fixture()
        job = self.manifest['actions/jobs/3']
        job['head_sha'] = STABLE
        with self.assertRaisesRegex(ValueError, 'missing or ambiguous Pages deployment job'):
            self.resolve()
        job['head_sha'] = SOURCE
        job['steps'] = [{'name': 'GitHub-Pages-Deployment · Versuch 1', 'conclusion': 'failure'}]
        with self.assertRaisesRegex(ValueError, 'missing or ambiguous Pages deployment job'):
            self.resolve()

    def test_run_level_ambiguous_and_incomplete_inventory_fail_closed(self):
        self.run_level_fixture()
        jobs = self.manifest['actions/runs/2/jobs?per_page=100']
        jobs['jobs'].append({**self.manifest['actions/jobs/3'], 'id': 7})
        jobs['total_count'] = 2
        with self.assertRaisesRegex(ValueError, 'ambiguous Pages deployment job'):
            self.resolve()
        jobs['total_count'] = 3
        with self.assertRaisesRegex(ValueError, 'incomplete Pages job inventory'):
            self.resolve()

    def test_run_level_unknown_origin_and_run_attempt_rejected(self):
        self.run_level_fixture()
        self.manifest['deployments/1/statuses?per_page=1'][0]['log_url'] = (
            'https://attacker.example/actions/runs/2')
        with self.assertRaisesRegex(ValueError, 'untrusted Pages deployment run link'):
            self.resolve()
        self.run_level_fixture()
        self.manifest['actions/jobs/3']['run_attempt'] = 2
        with self.assertRaisesRegex(ValueError, 'missing or ambiguous Pages deployment job'):
            self.resolve()

    def test_main_drift_is_rejected(self):
        self.manifest['git/ref/heads/main']['object']['sha'] = SOURCE
        with self.assertRaisesRegex(ValueError, 'lineage'):
            self.resolve()

    def test_failed_latest_pages_attempt_keeps_verified_previous_site(self):
        older = self.manifest['deployments?environment=github-pages&per_page=30'][0]
        self.manifest['deployments?environment=github-pages&per_page=30'] = [
            {'id': 19, 'sha': SOURCE, 'environment': 'github-pages'}, older]
        self.manifest['deployments/19/statuses?per_page=1'] = [
            {'state': 'failure', 'log_url': f'https://github.com/{REPOSITORY}/actions/runs/19'}]
        self.assertEqual(self.resolve()['deployment_id'], 1)
        self.assertEqual(self.resolve()['artifact_digest'], DIGEST)

    def test_newer_success_from_unrelated_source_fails_closed(self):
        older = self.manifest['deployments?environment=github-pages&per_page=30'][0]
        self.manifest['deployments?environment=github-pages&per_page=30'] = [
            {'id': 19, 'sha': 'f' * 40, 'environment': 'github-pages'}, older]
        self.manifest['deployments/19/statuses?per_page=1'] = [
            {'state': 'success', 'log_url': f'https://github.com/{REPOSITORY}/actions/runs/19'}]
        with self.assertRaisesRegex(
                ValueError,
                r'not on Stable source \(deployment_id=19, deployment_sha=f{40}\)'):
            self.resolve()

    def test_foreign_pages_diagnostic_never_echoes_untrusted_fields(self):
        older = self.manifest['deployments?environment=github-pages&per_page=30'][0]
        self.manifest['deployments?environment=github-pages&per_page=30'] = [
            {'id': 'malicious\nSECRET=do-not-log', 'sha': 'bad\nSECRET=do-not-log',
             'environment': 'github-pages'}, older]
        self.manifest['deployments/malicious\nSECRET=do-not-log/statuses?per_page=1'] = [
            {'state': 'success', 'log_url': 'https://evil.invalid/?token=do-not-log'}]
        with self.assertRaisesRegex(ValueError, 'invalid Pages deployment ID') as caught:
            self.resolve()
        self.assertNotIn('do-not-log', str(caught.exception))

    def nonpublishing_fixture(self, *, event_sha=None):
        pending = 'd' * 40
        event_sha = event_sha or pending
        self.manifest['git/ref/heads/main']['object']['sha'] = pending
        self.manifest[f'compare/{STABLE}...{pending}'] = {
            'status': 'ahead', 'merge_base_commit': {'sha': STABLE},
            'base_commit': {'sha': STABLE},
        }
        if event_sha != pending:
            self.manifest[f'compare/{event_sha}...{pending}'] = {
                'status': 'ahead', 'merge_base_commit': {'sha': event_sha},
                'base_commit': {'sha': event_sha},
            }
        original = self.manifest['deployments?environment=github-pages&per_page=30'][0]
        self.manifest['deployments?environment=github-pages&per_page=30'] = [
            {'id': 19, 'sha': event_sha, 'environment': 'github-pages'}, original]
        self.manifest['deployments/19/statuses?per_page=1'] = [{
            'state': 'success', 'log_url': f'https://github.com/{REPOSITORY}/actions/runs/19/job/20'}]
        self.manifest['actions/runs/19'] = {
            'id': 19, 'path': '.github/workflows/mid-ruc-preprocess.yml',
            'head_sha': event_sha, 'head_branch': 'main',
            'head_repository': {'full_name': REPOSITORY},
            'run_attempt': 1, 'status': 'completed', 'conclusion': 'success',
        }
        required = [
            ('RUC-Basis und laufendes Release gegen aktuellen MID-Stable-Stand prüfen', 'success'),
            ('Vor dem großen Snapshot-Download authentifizierten Contract-Hash prüfen', 'skipped'),
            ('Vorbereiteten RUC-Snapshot laden', 'skipped'),
            ('GitHub-Pages-Artefakt hochladen', 'skipped'),
            ('MID + RUC kostenfrei auf GitHub Pages veröffentlichen', 'skipped'),
            ('Nach fehlgeschlagenem Codec-Healthcheck RUC-Rohsnapshot zurückveröffentlichen', 'skipped'),
            ('Rollback-Rohdaten als GitHub-Pages-Artefakt hochladen', 'skipped'),
            ('RUC-Ergebnis eindeutig zusammenfassen', 'success'),
        ]
        self.manifest['actions/jobs/20'] = {
            'id': 20, 'run_id': 19, 'head_sha': event_sha,
            'run_attempt': 1, 'status': 'completed', 'conclusion': 'success',
            'name': 'MID + RUC kostenfrei auf GitHub Pages veröffentlichen',
            'steps': [{'name': name, 'conclusion': outcome} for name, outcome in required],
        }
        self.manifest[f'contents/.github/workflows/mid-ruc-preprocess.yml?ref={event_sha}'] = {
            'sha': 'f43d49a53a86bf41c3797a0c8c7e047a32f22863'}
        return pending

    def test_verified_nonpublishing_ruc_environment_never_hides_real_stable_artifact(self):
        for event_sha in ('d' * 40, 'e' * 40, STABLE):
            with self.subTest(event_sha=event_sha):
                self.setUp()
                pending = self.nonpublishing_fixture(event_sha=event_sha)
                proof = resolve_installer_pages(STABLE, self.manifest.__getitem__,
                                                pending_release=pending)
                self.assertEqual(proof['deployment_id'], 1)
                self.assertEqual(proof['artifact_id'], 4)
                self.assertEqual(proof['artifact_digest'], DIGEST)

    def test_only_verified_inactive_nonpublication_is_skipped(self):
        pending = self.nonpublishing_fixture()
        original = self.manifest['deployments/19/statuses?per_page=1'][0]
        inactive = {'state': 'inactive'}
        self.manifest['deployments/19/statuses?per_page=1'] = [inactive]
        self.manifest['deployments/19/statuses?per_page=30'] = [inactive, original]
        proof = resolve_installer_pages(STABLE, self.manifest.__getitem__, pending_release=pending)
        self.assertEqual(proof['deployment_id'], 1)
        self.manifest['actions/jobs/20']['steps'][4]['conclusion'] = 'success'
        with self.assertRaisesRegex(ValueError, 'not in a safe terminal state'):
            resolve_installer_pages(STABLE, self.manifest.__getitem__, pending_release=pending)

    def test_inactive_stable_requires_authenticated_archive_and_live_match(self):
        original = self.manifest['deployments/1/statuses?per_page=1'][0]
        inactive = {'state': 'inactive'}
        self.manifest['deployments/1/statuses?per_page=1'] = [inactive]
        self.manifest['deployments/1/statuses?per_page=30'] = [inactive, original]
        verified = []

        def attest(identity):
            verified.append(identity)
            return True

        with self.assertRaisesRegex(ValueError, 'does not match the public site'):
            resolve_installer_pages(
                STABLE, self.manifest.__getitem__, verify_inactive=lambda _: False,
            )
        proof = resolve_installer_pages(STABLE, self.manifest.__getitem__, verify_inactive=attest)
        self.assertEqual(verified, [proof])
        self.assertEqual(proof['deployment_id'], 1)
        original['log_url'] = 'https://example.invalid/actions/runs/1'
        with self.assertRaisesRegex(ValueError, 'untrusted Pages deployment run link'):
            resolve_installer_pages(STABLE, self.manifest.__getitem__, verify_inactive=attest)
        self.assertEqual(verified, [proof])

    def test_inactive_public_proof_checks_bytes_and_optional_absence(self):
        with TemporaryDirectory() as directory:
            scratch = Path(directory)
            archive = scratch / 'artifact.tar'
            expected = b'published'
            with tarfile.open(archive, 'w') as tar:
                for name in install_fast_pages.REQUIRED_PUBLIC_FILES:
                    member = tarfile.TarInfo('./' + name)
                    member.size = len(expected)
                    tar.addfile(member, io.BytesIO(expected))

            proof_tokens = set()

            def response(command, **kwargs):
                self.assertEqual(command[command.index('--retry') + 1], '2')
                self.assertEqual(kwargs.get('timeout'), 25)
                self.assertRegex(command[-1], r'\?mid-pages-proof=[0-9a-f]{32}$')
                token = command[-1].rsplit('=', 1)[-1]
                self.assertNotIn(token, proof_tokens)
                proof_tokens.add(token)
                name = command[-1].removeprefix('https://www.midwx.app/').split('?', 1)[0]
                if name in install_fast_pages.REQUIRED_PUBLIC_FILES:
                    data = b'mismatch' if name == mismatch else expected
                    Path(command[command.index('--output') + 1]).write_bytes(data)
                    status = '200'
                else:
                    status = missing_status
                return type('Response', (), {'stdout': status})()

            with patch.object(install_fast_pages.subprocess, 'run', side_effect=response):
                mismatch, missing_status = None, '404'
                self.assertTrue(install_fast_pages.public_pages_match(archive, scratch))
                mismatch = 'ruc/latest.json'
                self.assertFalse(install_fast_pages.public_pages_match(archive, scratch))
                mismatch, missing_status = None, '403'
                self.assertFalse(install_fast_pages.public_pages_match(archive, scratch))

    def test_nonpublication_rejects_changed_source_and_real_pages_deploy(self):
        for mutation in ('wrong_workflow_blob', 'actual_pages_deployed',
                         'bad_run_origin', 'bad_job_attempt', 'wrong_guard',
                         'unrelated_ancestor', 'wrong_log_url', 'wrong_repo'):
            with self.subTest(mutation=mutation):
                self.setUp()
                pending = self.nonpublishing_fixture()
                job = self.manifest['actions/jobs/20']
                run = self.manifest['actions/runs/19']
                if mutation == 'wrong_workflow_blob':
                    self.manifest['contents/.github/workflows/mid-ruc-preprocess.yml?ref=' + pending]['sha'] = '9' * 40
                elif mutation == 'actual_pages_deployed':
                    job['steps'][4]['conclusion'] = 'success'
                elif mutation == 'bad_run_origin':
                    run['path'] = '.github/workflows/surprise.yml'
                elif mutation == 'bad_job_attempt':
                    job['run_attempt'] = 2
                elif mutation == 'wrong_guard':
                    job['steps'][0]['conclusion'] = 'failure'
                elif mutation == 'unrelated_ancestor':
                    older = 'e' * 40
                    self.setUp()
                    pending = self.nonpublishing_fixture(event_sha=older)
                    self.manifest[f'compare/{older}...{pending}']['merge_base_commit']['sha'] = SOURCE
                elif mutation == 'wrong_log_url':
                    self.manifest['deployments/19/statuses?per_page=1'][0]['log_url'] = (
                        'https://github.com/MeteoMartini/MID/actions/runs/19')
                else:
                    run['head_repository']['full_name'] = 'Untrusted/MID'
                with self.assertRaisesRegex(ValueError, 'not on Stable source'):
                    resolve_installer_pages(STABLE, self.manifest.__getitem__,
                                            pending_release=pending)

    def test_nonpublication_does_not_skip_real_stable_ruc_publisher(self):
        self.fast_fixture()
        self.manifest['actions/runs/2']['status'] = 'completed'
        self.manifest['actions/jobs/3']['status'] = 'completed'
        self.assertEqual(self.resolve()['artifact_id'], 4)

    def test_ruc_pages_environment_sha_admission_and_fail_closed_race(self):
        repo = Path(__file__).resolve().parents[2]
        a = (repo / '.github/workflows/mid-ruc-preprocess.yml').read_text(encoding='utf-8')
        b = (repo / 'ci/github/workflows/mid-ruc-preprocess.yml').read_text(encoding='utf-8')
        self.assertEqual(a, b, 'protected workflow and source mirror must remain identical')
        publish = a.split('\n  publish:\n', 1)[1].split('\n  diagnostics:\n', 1)[0]
        publish_fast = a.split('\n  publish_fast:\n', 1)[1]
        for name, publisher in (('publish', publish), ('publish_fast', publish_fast)):
            admission = name + '_admission'
            admission_job = a.split(f'\n  {admission}:\n', 1)[1].split(f'\n  {name}:\n', 1)[0]
            admission_if = next(line for line in admission_job.splitlines() if line.startswith('    if: '))
            publish_if = next(line for line in publisher.splitlines() if line.startswith('    if: '))
            mode_guard = " && vars.MID_RUC_DATA_PLANE_MODE != 'independent-v1'"
            self.assertEqual(publish_if, admission_if.replace(mode_guard, '')[:-3] +
                             f" && needs.{admission}.result == 'success'" + mode_guard + ' }}')
            expected_sha = 'needs.prepare.outputs.stable_sha' if name == 'publish' else 'needs.qualify_fast.outputs.stable_sha'
            self.assertIn('github.sha == ' + expected_sha, admission_if)
        self.assertIn('ref: ${{ needs.prepare.outputs.stable_sha }}', publish)
        guard = publish.split('      - name: RUC-Basis und laufendes Release gegen aktuellen MID-Stable-Stand prüfen', 1)[1].split(
            '      - name: Exakte Producer-Artefakt-ID prüfen', 1)[0]
        self.assertEqual(guard.count('            exit 1'), 3)
        self.assertNotIn('            exit 0', guard)
        self.assertIn('    environment:\n      name: github-pages', publish)
        self.assertIn('    environment:\n      name: github-pages', publish_fast)

    def test_superseded_deployment_is_rejected(self):
        original = self.manifest['deployments/1/statuses?per_page=1'][0]
        inactive = {'state': 'inactive'}
        self.manifest['deployments/1/statuses?per_page=1'] = [inactive]
        self.manifest['deployments/1/statuses?per_page=30'] = [inactive, original]
        with self.assertRaisesRegex(ValueError, 'not in a safe terminal state'):
            self.resolve()

    def test_historical_installer_job_requires_original_inventory_and_public_proof(self):
        self.manifest['actions/runs/2'].update(run_attempt=2, status='completed')
        job = self.manifest['actions/jobs/3']
        inventory = {'total_count': 1, 'jobs': [dict(job)]}
        self.manifest['actions/runs/2/attempts/1/jobs?per_page=100'] = inventory

        def resolve_with(proof):
            return resolve_installer_pages(STABLE, self.manifest.__getitem__,
                                            verify_inactive=proof)

        with self.assertRaisesRegex(ValueError, 'historical Pages attempt'):
            self.resolve()
        with self.assertRaisesRegex(ValueError, 'archive does not match'):
            resolve_with(lambda _: False)
        self.assertEqual(resolve_with(lambda proof: proof['artifact_digest'] == DIGEST)['artifact_id'], 4)
        for jobs in ([dict(job, id=99)], [dict(job), dict(job, conclusion='failure')]):
            with self.subTest(jobs=jobs):
                inventory.update(jobs=jobs, total_count=len(jobs))
                with self.assertRaisesRegex(ValueError, 'historical Pages job missing or ambiguous'):
                    resolve_with(lambda _: True)

    def test_ruc_historical_active_proof_is_not_inactive_admission(self):
        self.manifest['actions/runs/2'].update(run_attempt=2, status='completed')
        job = self.manifest['actions/jobs/3']
        historic_path = 'actions/runs/2/attempts/1/jobs?per_page=100'
        self.manifest[historic_path] = {'total_count': 1, 'jobs': [dict(job)]}
        calls = []
        def proof(identity):
            calls.append(identity)
            return identity['artifact_id'] == 4 and identity['artifact_digest'] == DIGEST
        def resolve_with(callback):
            return resolve_installer_pages(STABLE, self.manifest.__getitem__,
                                            verify_historical=callback)
        self.assertEqual(resolve_with(proof)['artifact_id'], 4)
        self.assertEqual(len(calls), 1)
        with self.assertRaisesRegex(ValueError, 'archive does not match'):
            resolve_with(lambda _: False)
        # No inactive admission merely because a historical proof is available.
        path = 'deployments/1/statuses?per_page=1'
        original = self.manifest[path][0]
        self.manifest[path] = [{'state': 'inactive'}]
        self.manifest['deployments/1/statuses?per_page=30'] = [self.manifest[path][0], original]
        with self.assertRaisesRegex(ValueError, 'not in a safe terminal state'):
            resolve_with(proof)
        self.assertEqual(len(calls), 1)

    def test_historical_evidence_must_remain_identical_after_public_proof(self):
        self.manifest['actions/runs/2'].update(run_attempt=2, status='completed')
        job = self.manifest['actions/jobs/3']
        historic_path = 'actions/runs/2/attempts/1/jobs?per_page=100'
        self.manifest[historic_path] = {'total_count': 1, 'jobs': [dict(job)]}
        for path in ('actions/runs/2', historic_path, 'actions/jobs/3',
                     'actions/runs/2/artifacts?per_page=100'):
            with self.subTest(path=path):
                proof_done = False
                def proof(_):
                    nonlocal proof_done
                    proof_done = True
                    return True
                def api(key):
                    data = self.manifest[key]
                    if proof_done and key == path:
                        return dict(data, changed=True)
                    return data
                with self.assertRaisesRegex(ValueError, 'historical Pages evidence changed'):
                    resolve_installer_pages(STABLE, api, verify_historical=proof)

    def test_ruc_entry_points_supply_historical_public_proof(self):
        import resolve_fast_pages_base as resolver
        with (patch.object(resolver, 'resolve_installer_pages',
                           return_value={'artifact_id': 4}) as resolve,
              patch.object(install_fast_pages, 'verify_historical_pages') as proof,
              patch('sys.argv', ['resolve_fast_pages_base.py', '--stable-sha', STABLE]),
              patch('builtins.print')):
            resolver.main()
            self.assertIs(resolve.call_args.kwargs['verify_historical'], proof)
            self.assertNotIn('verify_inactive', resolve.call_args.kwargs)
        self.manifest['actions/runs/2'].update(run_attempt=2, status='completed')
        job = self.manifest['actions/jobs/3']
        self.manifest['actions/runs/2/attempts/1/jobs?per_page=100'] = {
            'total_count': 1, 'jobs': [dict(job)],
        }
        baseline = resolve_installer_pages(STABLE, self.manifest.__getitem__,
                                            verify_historical=lambda _: True)
        with TemporaryDirectory() as temp:
            bundle = Path(temp)
            (bundle / 'pages-base.json').write_text(json.dumps(baseline), encoding='utf-8')
            with patch('verify_fast_pages_publish.verify_historical_pages',
                       return_value=True) as proof:
                with self.assertRaisesRegex(FileNotFoundError, 'fast-delivery-proof.json'):
                    verify_delivery(bundle, bundle, STABLE, api=self.manifest.__getitem__)
                proof.assert_called_once_with(baseline)
            with patch('verify_fast_pages_publish.verify_historical_pages', return_value=False):
                with self.assertRaisesRegex(ValueError, 'archive does not match'):
                    verify_delivery(bundle, bundle, STABLE, api=self.manifest.__getitem__)

    def test_historical_public_proof_uses_digest_checked_archive(self):
        identity = {'artifact_id': 4, 'artifact_digest': DIGEST}
        for matches in (True, False):
            with self.subTest(matches=matches):
                with (patch.object(install_fast_pages, 'download_pages',
                                   return_value=Path('archive.tar')) as download,
                      patch.object(install_fast_pages, 'public_pages_match',
                                   return_value=matches) as public):
                    self.assertIs(install_fast_pages.verify_historical_pages(identity), matches)
                    self.assertEqual(download.call_args.args[0], identity)
                    self.assertEqual(public.call_args.args,
                                     (Path('archive.tar'), download.call_args.args[1]))

    def catalog_only_fixture(self, workflow_sha='e679cb19a517e74ccca7ba57e0008e71b46ba74d'):
        run = self.manifest['actions/runs/2']
        actor = 'mid-release-bot-meteomartini[bot]'
        run.update(status='completed', conclusion='failure', event='workflow_dispatch',
                   repository={'full_name': REPOSITORY}, actor={'login': actor},
                   triggering_actor={'login': actor})
        self.manifest['commits/' + STABLE] = {
            'sha': STABLE, 'author': {'login': actor}, 'committer': {'login': actor},
            'parents': [{'sha': SOURCE}], 'commit': {'message': 'Install MID v0.9.85.518'},
        }
        self.manifest['contents/.github/workflows/install-mid.yml?ref=' + SOURCE] = {
            'sha': workflow_sha,
        }
        job = self.manifest['actions/jobs/3']
        job.update(status='completed')
        final = 'Erfolgreichen Pages-/Worker-Release finalisieren'
        catalog = 'SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren'
        names = [
            'Release-ZIP prüfen und immutable Snapshot vorbereiten',
            'Release-Core, Build, Audit und iOS prüfen',
            'Vollständig geprüften Release sammeln und committen',
            'Geprüften MID-Worker sicher automatisch veröffentlichen', final,
            *(f'Release-Core-Regression · core-{n}/4' for n in range(1, 5)),
            *(f'Release-Heavy · {name}' for name in (
                'heavy-mountain-visual ·', 'heavy-native-map ·', 'heavy-browser-state ·',
                'heavy-unified-map · 1/3', 'heavy-unified-map · 2/3', 'heavy-unified-map · 3/3')),
            'GitHub-Pages-Artefakt parallel vorbereiten',
            'MID auf GitHub Pages veröffentlichen · Versuch 2',
            'MID auf GitHub Pages veröffentlichen · Versuch 3',
            'Pages-Retry abkühlen · 1', 'Pages-Retry abkühlen · 2', catalog,
        ]
        def make_job(i, name):
            return {'id': 100 + i, 'name': name, 'run_id': 2, 'run_attempt': 1,
                    'head_sha': SOURCE, 'status': 'completed',
                    'conclusion': 'success' if i < 15 else 'failure' if name == catalog else 'skipped',
                    'steps': []}
        by_name = {name: make_job(i, name) for i, name in enumerate(names)}
        by_name[job['name']] = dict(job)
        by_name[final]['steps'] = [
            {'name': 'Geprüften Release ausschließlich per API-Fast-Forward nach mid-stable promoten', 'conclusion': 'success'},
            {'name': 'Finalen Stable-SHA verifizieren und Qualitätsstatus setzen', 'conclusion': 'success'},
        ]
        by_name[catalog]['steps'] = [{
            'name': 'SHA-/Job-/Pages-/Worker-/Tag-Provenienz verifizieren und GitHub Release erzeugen',
            'conclusion': 'failure',
        }]
        if workflow_sha in ('93ec7e7157a9ad98f0505f54ba2bd56f07267461',
                            'dc4cb28eda0c2bd579f5562b44d387c9f7e518f2',
                            'f19bca35799d1b7402153fccde7c0e74f6fbb18f',
                            'be39a205c29eef23481544b38c9b2534be924955',
                            '276f70cdf8e02c58b58a34c70200ca8b162cfeaf',
                            '579a89bc1d9c3ef133d59033ca62c35a8fef5655',
                            '82a850599d9645d89a7b622220000626d54f96a0',
                            'a62623978b539c9ae1caf5cbb686459a0a1ce698',
                            'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
                            'af9cd95a2f5129c87533405a05ff2f97777abeb6',
                            '6f77e77abc21cdae52cba4e5836bb6e524c80a02',
                            '7850a4e01dbdaf71fb20a779fa582e068285763b',
                            '5becf12e420556d2713c3d922cdbf2caedebe5a8'):
            by_name[CATALOG_SIGNER_JOB] = {
                **make_job(90, CATALOG_SIGNER_JOB), 'conclusion': 'success',
                'steps': [{'name': name, 'conclusion': 'success'}
                          for name in CATALOG_SIGNER_STEPS],
            }
        key = 'actions/runs/2/attempts/1/jobs?per_page=100'
        self.manifest[key] = {'total_count': len(by_name), 'jobs': list(by_name.values())}
        return key, by_name

    def test_marked_current_pages_outcome_distinguishes_masked_retry(self):
        _, jobs = self.catalog_only_fixture('be39a205c29eef23481544b38c9b2534be924955')
        def page(n, marker):
            return {'status': 'completed', 'conclusion': 'success', 'steps': [
                {'name': f'GitHub-Pages-Deployment · Versuch {n}', 'number': 10,
                 'status': 'completed', 'conclusion': 'success'},
                {'name': 'Erfolgreichen Pages-Versuch markieren', 'number': 11,
                 'status': 'completed', 'conclusion': marker},
            ]}
        first, second, third = (jobs[f'MID auf GitHub Pages veröffentlichen · Versuch {n}']
                                for n in range(1, 4))
        first.update(page(1, 'skipped'))
        first['steps'][0]['conclusion'] = 'skipped'
        second.update(page(2, 'success'))
        third.update(status='completed', conclusion='skipped', steps=[])
        jobs['Pages-Retry abkühlen · 1']['conclusion'] = 'success'
        jobs['Pages-Retry abkühlen · 2']['conclusion'] = 'skipped'
        self.assertIs(marked_catalog_pages_attempt(jobs), second)
        first['steps'][1]['conclusion'] = 'success'
        self.assertIsNone(marked_catalog_pages_attempt(jobs))
        first['steps'][1]['conclusion'] = 'skipped'
        self.assertIs(marked_catalog_pages_attempt(jobs), second)
        first['steps'][0]['conclusion'] = 'success'
        self.assertIsNone(marked_catalog_pages_attempt(jobs))
        first['steps'][0]['conclusion'] = 'skipped'
        second['steps'].pop()
        self.assertIsNone(marked_catalog_pages_attempt(jobs))

    def test_current_catalog_only_entrypoint_binds_marked_pages_winner(self):
        # Exercise the .603+ admission branch, not the historical .518 fixture.
        # An actually failed Pages job is deliberately not catalogue-only recovery.
        profiles = ('f19bca35799d1b7402153fccde7c0e74f6fbb18f',
                    'be39a205c29eef23481544b38c9b2534be924955',
                    '276f70cdf8e02c58b58a34c70200ca8b162cfeaf',
                            '579a89bc1d9c3ef133d59033ca62c35a8fef5655',
                            '82a850599d9645d89a7b622220000626d54f96a0',
                            'a62623978b539c9ae1caf5cbb686459a0a1ce698',
                            'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
                            'af9cd95a2f5129c87533405a05ff2f97777abeb6',
                            '6f77e77abc21cdae52cba4e5836bb6e524c80a02',
                            '7850a4e01dbdaf71fb20a779fa582e068285763b',
                            '5becf12e420556d2713c3d922cdbf2caedebe5a8')
        cases = ('valid_skipped_deploy', 'wrong_selected_job', 'missing_marker',
                 'double_winner', 'genuine_failed_earlier_job', 'later_execution',
                 'wrong_cooldown', 'foreign_profile', 'worker_failure')
        for workflow_sha in profiles:
            for case in cases:
                with self.subTest(workflow_sha=workflow_sha, case=case):
                    self.setUp()
                    key, jobs = self.catalog_only_fixture(workflow_sha)
                    self.manifest['commits/' + STABLE]['commit']['message'] = 'Install MID v0.9.85.603'

                    def page(n, deploy, marker):
                        return {'status': 'completed', 'conclusion': 'success', 'steps': [
                            {'name': f'GitHub-Pages-Deployment · Versuch {n}', 'number': 10,
                             'status': 'completed', 'conclusion': deploy},
                            {'name': 'Erfolgreichen Pages-Versuch markieren', 'number': 11,
                             'status': 'completed', 'conclusion': marker},
                        ]}

                    first, second, third = (
                        jobs[f'MID auf GitHub Pages veröffentlichen · Versuch {n}']
                        for n in range(1, 4))
                    first.update(page(1, 'skipped', 'skipped'))
                    second.update(page(2, 'success', 'success'))
                    third.update(status='completed', conclusion='skipped', steps=[])
                    jobs['Pages-Retry abkühlen · 1']['conclusion'] = 'success'
                    jobs['Pages-Retry abkühlen · 2']['conclusion'] = 'skipped'
                    selected = second
                    if case == 'wrong_selected_job':
                        selected = first
                    elif case == 'missing_marker':
                        second['steps'].pop()
                    elif case == 'double_winner':
                        first.update(page(1, 'success', 'success'))
                    elif case == 'genuine_failed_earlier_job':
                        first.update(page(1, 'failure', 'skipped'))
                        first['conclusion'] = 'failure'
                    elif case == 'later_execution':
                        third.update(page(3, 'skipped', 'skipped'))
                    elif case == 'wrong_cooldown':
                        jobs['Pages-Retry abkühlen · 1']['conclusion'] = 'skipped'
                    elif case == 'foreign_profile':
                        self.manifest['contents/.github/workflows/install-mid.yml?ref=' + SOURCE]['sha'] = 'f' * 40
                    elif case == 'worker_failure':
                        jobs['Geprüften MID-Worker sicher automatisch veröffentlichen']['conclusion'] = 'failure'

                    receipt = verified_catalog_only_installer(
                        self.manifest.__getitem__, self.manifest['actions/runs/2'],
                        selected, STABLE, SOURCE, True)
                    if case == 'valid_skipped_deploy':
                        self.assertEqual(receipt, (key, self.manifest[key]))
                    else:
                        self.assertIsNone(receipt)

    def test_native_setup_node_profile_is_exact_pin_only_and_keeps_history(self):
        old_pin = b'actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0'
        new_pin = b'actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0'
        staged = (Path(__file__).resolve().parents[2] /
                  'tools/ci/fixtures/native-install-mid-before-data-plane.yml').read_bytes()
        original = staged.replace(new_pin, old_pin)
        successor = original.replace(old_pin, new_pin)

        def blob(data):
            return hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()

        self.assertEqual(blob(original), 'be39a205c29eef23481544b38c9b2534be924955')
        self.assertEqual(original.count(old_pin), 6)
        self.assertEqual(blob(successor), '276f70cdf8e02c58b58a34c70200ca8b162cfeaf')
        self.assertEqual(successor.count(new_pin), 6)
        self.assertEqual(successor.replace(new_pin, old_pin), original)
        self.assertIn(staged, (original, successor))
        for data in (original, successor):
            self.assertIn(blob(data), CATALOG_ONLY_INSTALLER_WORKFLOW_SHAS)
        for before, after in ((new_pin, old_pin),
                              (b'contents: read', b'contents: write'),
                              (b'node-version: 22.23.5', b'node-version: 24'),
                              (b'queue: max', b'queue: 1')):
            with self.subTest(before=before):
                self.assertIn(before, successor)
                changed = successor.replace(before, after, 1)
                self.assertNotEqual(changed, successor)
                self.assertNotIn(blob(changed), CATALOG_ONLY_INSTALLER_WORKFLOW_SHAS)

    def test_catalog_only_failure_can_underpin_exact_promoted_pages(self):
        for workflow_sha in CATALOG_ONLY_INSTALLER_WORKFLOW_SHAS:
            with self.subTest(workflow_sha=workflow_sha):
                self.setUp()
                key, _ = self.catalog_only_fixture(workflow_sha)
                self.assertEqual(self.manifest[key]['total_count'],
                                 23 if workflow_sha in (
                                     '93ec7e7157a9ad98f0505f54ba2bd56f07267461',
                                     'dc4cb28eda0c2bd579f5562b44d387c9f7e518f2',
                            'f19bca35799d1b7402153fccde7c0e74f6fbb18f',
                            'be39a205c29eef23481544b38c9b2534be924955',
                            '276f70cdf8e02c58b58a34c70200ca8b162cfeaf',
                            '579a89bc1d9c3ef133d59033ca62c35a8fef5655',
                            '82a850599d9645d89a7b622220000626d54f96a0',
                            'a62623978b539c9ae1caf5cbb686459a0a1ce698',
                            'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
                            'af9cd95a2f5129c87533405a05ff2f97777abeb6',
                            '6f77e77abc21cdae52cba4e5836bb6e524c80a02',
                            '7850a4e01dbdaf71fb20a779fa582e068285763b',
                            '5becf12e420556d2713c3d922cdbf2caedebe5a8') else 22)
                self.assertEqual(self.resolve()['artifact_id'], 4)

    def test_signed_catalog_profile_never_accepts_another_graph_or_unverified_signer(self):
        cases = ('legacy_blob', 'signed_blob_with_legacy_jobs', 'missing', 'duplicate',
                 'skipped', 'failure', 'foreign', 'attempt', 'head', 'step_missing',
                 'step_failed', 'step_duplicate')
        for workflow_sha, case in (
                (profile, case)
                for profile in ('93ec7e7157a9ad98f0505f54ba2bd56f07267461',
                                'dc4cb28eda0c2bd579f5562b44d387c9f7e518f2',
                            'f19bca35799d1b7402153fccde7c0e74f6fbb18f',
                            'be39a205c29eef23481544b38c9b2534be924955',
                            '276f70cdf8e02c58b58a34c70200ca8b162cfeaf',
                            '579a89bc1d9c3ef133d59033ca62c35a8fef5655',
                            '82a850599d9645d89a7b622220000626d54f96a0',
                            'a62623978b539c9ae1caf5cbb686459a0a1ce698',
                            'a241273f6ec08b3d69c0efcc4c74813ed4f87379',
                            'af9cd95a2f5129c87533405a05ff2f97777abeb6',
                            '6f77e77abc21cdae52cba4e5836bb6e524c80a02',
                            '7850a4e01dbdaf71fb20a779fa582e068285763b',
                            '5becf12e420556d2713c3d922cdbf2caedebe5a8')
                for case in cases):
            with self.subTest(workflow_sha=workflow_sha, case=case):
                self.setUp()
                key, jobs = self.catalog_only_fixture(workflow_sha)
                inventory = self.manifest[key]
                signer = jobs[CATALOG_SIGNER_JOB]
                if case == 'legacy_blob':
                    self.manifest['contents/.github/workflows/install-mid.yml?ref=' + SOURCE]['sha'] = 'e679cb19a517e74ccca7ba57e0008e71b46ba74d'
                elif case in ('signed_blob_with_legacy_jobs', 'missing'):
                    inventory['jobs'].remove(signer)
                    inventory['total_count'] = len(inventory['jobs'])
                    if case == 'missing':
                        inventory['jobs'].append({**signer, 'name': 'Unbekannter Job'})
                        inventory['total_count'] += 1
                elif case == 'duplicate':
                    inventory['jobs'].append({**signer, 'id': signer['id'] + 1})
                    inventory['total_count'] += 1
                elif case in ('skipped', 'failure'):
                    signer['conclusion'] = case
                elif case == 'foreign':
                    signer['run_id'] = 999
                elif case == 'attempt':
                    signer['run_attempt'] = 2
                elif case == 'head':
                    signer['head_sha'] = 'f' * 40
                elif case == 'step_missing':
                    signer['steps'].pop()
                elif case == 'step_failed':
                    signer['steps'][0]['conclusion'] = 'failure'
                elif case == 'step_duplicate':
                    signer['steps'].append(dict(signer['steps'][0]))
                with self.assertRaisesRegex(ValueError, 'installer attempt does not match'):
                    self.resolve()

    def test_current_installer_has_an_explicitly_reviewed_catalog_proof(self):
        # Fail before deployment after future workflow upgrades until their
        # exact job graph/permissions have been independently reviewed again.
        workflow = Path(__file__).resolve().parents[2] / '.github/workflows/install-mid.yml'
        data = workflow.read_bytes()
        blob = hashlib.sha1(b'blob ' + str(len(data)).encode('ascii') + b'\0' + data).hexdigest()
        self.assertIn(blob, CATALOG_ONLY_INSTALLER_WORKFLOW_SHAS)


    def test_catalog_only_never_accepts_a_missing_or_failed_production_gate(self):
        for case in ('worker', 'core', 'heavy', 'final', 'final_step', 'catalog_step',
                     'other_pages', 'workflow', 'actor', 'attempt', 'inventory', 'duplicate'):
            with self.subTest(case=case):
                self.setUp()
                key, jobs = self.catalog_only_fixture()
                final = jobs['Erfolgreichen Pages-/Worker-Release finalisieren']
                catalog = jobs['SHA-verifizierten GitHub Release-Katalog nach Stable aktualisieren']
                if case == 'worker':
                    jobs['Geprüften MID-Worker sicher automatisch veröffentlichen']['conclusion'] = 'failure'
                elif case == 'core':
                    jobs['Release-Core-Regression · core-1/4']['conclusion'] = 'cancelled'
                elif case == 'heavy':
                    jobs['Release-Heavy · heavy-native-map ·']['conclusion'] = 'failure'
                elif case == 'final':
                    final['conclusion'] = 'failure'
                elif case == 'final_step':
                    final['steps'].pop()
                elif case == 'catalog_step':
                    catalog['steps'][0]['conclusion'] = 'success'
                elif case == 'other_pages':
                    jobs['MID auf GitHub Pages veröffentlichen · Versuch 2']['conclusion'] = 'success'
                elif case == 'workflow':
                    self.manifest['contents/.github/workflows/install-mid.yml?ref=' + SOURCE]['sha'] = 'f' * 40
                elif case == 'actor':
                    self.manifest['actions/runs/2']['actor']['login'] = 'foreign'
                elif case == 'attempt':
                    final['run_attempt'] = 2
                elif case == 'inventory':
                    self.manifest[key]['jobs'].pop()
                else:
                    final['id'] = catalog['id']
                with self.assertRaisesRegex(ValueError, 'installer attempt does not match'):
                    self.resolve()

    def test_catalog_only_evidence_is_reread_before_return(self):
        key, _ = self.catalog_only_fixture()
        reads = 0

        def api(path):
            nonlocal reads
            if path == key:
                reads += 1
                if reads > 1:
                    return {'total_count': 0, 'jobs': []}
            return self.manifest[path]

        with self.assertRaisesRegex(ValueError, 'catalog-only installer evidence changed'):
            resolve_installer_pages(STABLE, api)

    def test_retried_action_cannot_supply_another_attempt(self):
        self.manifest['actions/jobs/3']['run_attempt'] = 2
        with self.assertRaisesRegex(ValueError, 'attempt'):
            self.resolve()

    def test_duplicate_artifacts_fail_closed(self):
        listing = self.manifest['actions/runs/2/artifacts?per_page=100']
        listing['total_count'] += 1
        listing['artifacts'].append({**listing['artifacts'][0], 'id': 5})
        with self.assertRaisesRegex(ValueError, 'ambiguous'):
            self.resolve()

    def fast_fixture(self, *, rollback=False):
        self.manifest['deployments?environment=github-pages&per_page=30'][0]['sha'] = STABLE
        run = self.manifest['actions/runs/2']
        job = self.manifest['actions/jobs/3']
        run.update(path='.github/workflows/mid-ruc-preprocess.yml', head_sha=STABLE)
        job.update(name='Unabhängige Fast Lane geschützt auf Pages veröffentlichen', head_sha=STABLE)
        names = ('Fast-Pages-Rückfall veröffentlichen', 'Rückkehr des originalen Vollpointers prüfen') if rollback else (
            'Fast-Pages-Kandidat veröffentlichen', 'Exakten Fast-Punkt und unveränderten Vollpointer öffentlich abfragen')
        job['steps'] = [{'name': name, 'conclusion': 'success'} for name in names]
        run['conclusion'] = job['conclusion'] = 'failure' if rollback else 'success'
        artifact = self.manifest['actions/runs/2/artifacts?per_page=100']['artifacts'][0]
        artifact['name'] = 'mid-fast-rollback-2-1' if rollback else 'mid-fast-pages-2-1'

    def test_repeated_fast_uses_exact_verified_archive(self):
        self.fast_fixture()
        proof = self.resolve()
        self.assertEqual(proof['source_sha'], STABLE)
        self.assertEqual(proof['artifact_id'], 4)
        self.assertEqual(proof['artifact_digest'], DIGEST)

    def test_verified_rollback_can_be_the_next_baseline(self):
        self.fast_fixture(rollback=True)
        self.assertEqual(self.resolve()['artifact_id'], 4)
        self.manifest['actions/jobs/3']['steps'][1]['conclusion'] = 'failure'
        with self.assertRaisesRegex(ValueError, 'readback'):
            self.resolve()

    def test_fast_attempt_without_public_readback_rejected(self):
        self.fast_fixture()
        self.manifest['actions/jobs/3']['steps'].pop()
        with self.assertRaisesRegex(ValueError, 'readback'):
            self.resolve()

    def test_pending_installer_must_descend_from_actual_stable(self):
        pending = 'f' * 40
        self.manifest['git/ref/heads/main']['object']['sha'] = pending
        lineage = {'status': 'ahead', 'merge_base_commit': {'sha': STABLE},
                   'base_commit': {'sha': STABLE}}
        self.manifest[f'compare/{STABLE}...{pending}'] = lineage
        proof = resolve_installer_pages(STABLE, self.manifest.__getitem__, pending_release=pending)
        self.assertEqual(proof['artifact_id'], 4)
        lineage['merge_base_commit']['sha'] = SOURCE
        with self.assertRaisesRegex(ValueError, 'descend'):
            resolve_installer_pages(STABLE, self.manifest.__getitem__, pending_release=pending)

    def test_installer_second_slot_requires_its_own_successful_upload(self):
        job = self.manifest['actions/jobs/3']
        job['name'] = 'MID auf GitHub Pages veröffentlichen · Versuch 2'
        job['steps'] = [{'name': 'GitHub-Pages-Deployment · Versuch 2', 'conclusion': 'success'}]
        with self.assertRaisesRegex(ValueError, 'ambiguous'):
            self.resolve()
        job['steps'].append({'name': 'Pages-Artefakt nur bei Bedarf hochladen · Versuch 2',
                             'conclusion': 'success'})
        self.manifest['actions/runs/2/artifacts?per_page=100']['artifacts'][0]['name'] = 'github-pages-2-2'
        self.assertEqual(self.resolve()['artifact_id'], 4)


if __name__ == '__main__':
    unittest.main()
