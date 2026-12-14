"""Original execution and receipt counterexamples for the native Full boundary."""
import copy
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import native_full as native


class NativeFullTest(unittest.TestCase):
    def setUp(self):
        self.sha = 'a' * 40
        own = {'id': native.REPOSITORY_ID, 'full_name': native.REPOSITORY}
        self.run = {'id': 42, 'run_attempt': 2, 'path': native.WORKFLOW,
                    'head_branch': 'main', 'head_sha': self.sha, 'event': 'workflow_dispatch',
                    'repository': own, 'head_repository': own}
        self.jobs = {'total_count': 1, 'jobs': [{'id': 8, 'name': 'prepare',
                     'status': 'completed', 'conclusion': 'success', 'run_id': 42,
                     'run_attempt': 2, 'head_sha': self.sha}]}
        self.artifacts = {'total_count': 2, 'artifacts': [
            {'id': index + 10, 'name': f'mid-ruc-{kind}-42-2', 'expired': False,
             'digest': 'sha256:' + 'b' * 64, 'size_in_bytes': 120,
             'workflow_run': {'id': 42}}
            for index, kind in enumerate(('data', 'rollback'))]}
        self.final = None
        self.run_reads = 0

    def get(self, path):
        if path == 'actions/runs/42':
            self.run_reads += 1
            return self.final if self.final is not None and self.run_reads > 1 else self.run
        if path == 'actions/runs/42/attempts/2/jobs?per_page=100':
            return self.jobs
        if path == 'actions/runs/42/artifacts?per_page=100':
            return self.artifacts
        self.fail('unexpected API read ' + path)

    def resolve(self):
        return native.authenticate_original(self.get, 42, self.sha)

    def receipt(self):
        return {'schema': native.SCHEMA, 'producer': {
            'repository': native.REPOSITORY, 'repositoryId': native.REPOSITORY_ID,
            'workflow': native.WORKFLOW, 'eventSha': self.sha, 'runId': 42, 'runAttempt': 2},
            'science': {'repository': native.SCIENCE_REPOSITORY, 'sourceSha': 'c' * 40}}

    def test_exact_original_has_distinct_science_and_data_identity(self):
        identity = self.resolve()
        self.assertEqual(identity['producer_repository'], native.REPOSITORY)
        self.assertEqual(identity['data_artifact_id'], '10')
        self.assertEqual(identity['rollback_artifact_id'], '11')
        native.verify_identity(self.receipt(), identity)
        self.assertEqual(self.run_reads, 2)

    def test_foreign_or_unreviewed_workflow_cannot_supply_native_full(self):
        for key, value in [('head_sha', 'd' * 40), ('head_branch', 'codex/draft'),
                           ('path', '.github/workflows/publish.yml'), ('event', 'pull_request'),
                           ('run_attempt', 0), ('repository', {'full_name': native.REPOSITORY})]:
            with self.subTest(key=key):
                original = self.run.copy()
                self.run[key] = value
                with self.assertRaises(ValueError):
                    self.resolve()
                self.run = original

    def test_failed_or_wrong_attempt_prepare_cannot_supply_native_full(self):
        for key, value in [('conclusion', 'failure'), ('status', 'in_progress'),
                           ('run_attempt', 1), ('head_sha', 'd' * 40), ('run_id', 43)]:
            with self.subTest(key=key):
                original = self.jobs['jobs'][0].copy()
                self.jobs['jobs'][0][key] = value
                with self.assertRaises(ValueError):
                    self.resolve()
                self.jobs['jobs'][0] = original

    def test_partial_or_ambiguous_jobs_fail(self):
        self.jobs['total_count'] = 2
        with self.assertRaises(ValueError):
            self.resolve()
        self.jobs['jobs'].append(copy.deepcopy(self.jobs['jobs'][0]))
        with self.assertRaises(ValueError):
            self.resolve()

    def test_expired_wrong_or_digestless_artifacts_fail(self):
        for key, value in [('expired', True), ('digest', 'missing'), ('id', 0),
                           ('size_in_bytes', 1_000_000_000), ('workflow_run', {'id': 43})]:
            with self.subTest(key=key):
                original = self.artifacts['artifacts'][0].copy()
                self.artifacts['artifacts'][0][key] = value
                with self.assertRaises(ValueError):
                    self.resolve()
                self.artifacts['artifacts'][0] = original

    def test_native_full_requires_both_original_rollback_and_data(self):
        self.artifacts = {'total_count': 1, 'artifacts': self.artifacts['artifacts'][:1]}
        with self.assertRaises(ValueError):
            self.resolve()

    def test_changed_attempt_during_resolution_fails(self):
        self.final = {**self.run, 'run_attempt': 3}
        with self.assertRaisesRegex(ValueError, 'changed during resolution'):
            self.resolve()

    def test_receipt_never_authenticates_itself(self):
        identity = self.resolve()
        for section, key, value in [('producer', 'repository', native.SCIENCE_REPOSITORY),
                                    ('producer', 'runAttempt', 1),
                                    ('producer', 'workflow', '.github/workflows/publish.yml'),
                                    ('producer', 'eventSha', 'd' * 40),
                                    ('science', 'repository', native.REPOSITORY),
                                    ('science', 'sourceSha', 'not-a-commit')]:
            with self.subTest(section=section, key=key):
                receipt = self.receipt()
                receipt[section][key] = value
                with self.assertRaises(ValueError):
                    native.verify_identity(receipt, identity)

    def test_legacy_receipt_remains_a_different_trust_boundary(self):
        receipt = self.receipt()
        receipt['schema'] = 'mid.ruc.prepared-snapshot.v1'
        with self.assertRaises(ValueError):
            native.verify_identity(receipt, self.resolve())

    def test_branch_execution_cannot_seal_a_production_receipt(self):
        with patch.object(native, 'science_module'), patch.object(native, 'git', return_value=self.sha):
            with tempfile.TemporaryDirectory() as directory:
                with self.assertRaisesRegex(ValueError, 'protected original'):
                    native.seal(Path(directory), Path('.'), Path('.'), {
                        'GITHUB_REPOSITORY': native.REPOSITORY,
                        'GITHUB_REPOSITORY_ID': str(native.REPOSITORY_ID),
                        'GITHUB_REF': 'refs/heads/codex/draft', 'GITHUB_SHA': self.sha})
                self.assertFalse((Path(directory) / native.RECEIPT).exists())


if __name__ == '__main__':
    unittest.main()
