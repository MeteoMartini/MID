#!/usr/bin/env python3
"""Real Git fixtures for independent observer lineage, without network."""
from copy import deepcopy
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from ruc_observer_lineage import PATHS, WORKFLOWS, profile, prove, validate_proof
from ruc_observer_execution_status import classify
from ruc_observer_artifact_bundle import bundle, read_artifact
from test_ruc_observer_artifact_bundle import artifact, directory, TIME
from ruc_github_observer_collect import collect
from test_ruc_github_observer_collect import Reader, run, artifact as github_artifact, CUTOFF

REF = 'MeteoMartini/MID/.github/workflows/' + WORKFLOWS[0] + '@refs/heads/main'
ARCHIVE = 'MeteoMartini/MID/.github/workflows/' + WORKFLOWS[1] + '@refs/heads/main'


class RealLineageTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.repo = self.root / 'repo'
        self.repo.mkdir()
        self.git('init', '-q')
        self.git('config', 'user.name', 'Observer fixture')
        self.git('config', 'user.email', 'observer@example.invalid')
        self.write('tools/ruc/reader.py', 'pass\n')
        for path in PATHS:
            if path != 'tools/ruc':
                self.write(path, 'name: test\n')
        self.write('src/app.ts', 'original\n')
        self.stable = self.commit()
        self.write('src/app.ts', 'changed\n')
        self.main = self.commit()
        self.git('checkout', '--detach', self.stable)

    def git(self, *args):
        return subprocess.check_output(['git', '-C', str(self.repo), *args],
                                       stderr=subprocess.DEVNULL, text=True).strip()

    def write(self, name, value):
        path = self.repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value)

    def commit(self):
        self.git('add', '.')
        self.git('commit', '-qm', 'fixture')
        return self.git('rev-parse', 'HEAD')

    def evidence(self, **overrides):
        args = dict(checkout=self.stable, stable=self.stable, main=self.main,
                    workflow_sha=self.main, workflow_ref=REF)
        return prove(self.repo, **(args | overrides))

    def change_main(self, path, value=None, mode=None):
        self.git('checkout', '--detach', self.main)
        p = self.repo / path
        if mode == 'symlink':
            p.unlink()
            p.symlink_to('unexpected')
        elif value is not None:
            self.write(path, value)
        else:
            p.unlink()
        self.main = self.commit()
        self.git('checkout', '--detach', self.stable)

    def test_exact_git_app_only_drift_allowed(self):
        p = self.evidence()
        self.assertNotEqual(self.main, self.stable)
        self.assertEqual(p['workflowProfile'], p['stableProfile'])
        self.assertEqual(p['workflowSha'], self.main)

    def test_ruc_change_rejected(self):
        self.change_main('tools/ruc/reader.py', 'changed\n')
        with self.assertRaisesRegex(ValueError, 'profile changed'):
            self.evidence()

    def test_workflow_mirror_drift_rejected(self):
        self.change_main('.github/workflows/' + WORKFLOWS[0], 'name: changed\n')
        with self.assertRaisesRegex(ValueError, 'mirrors differ'):
            self.evidence()

    def test_missing_workflow_rejected(self):
        self.change_main('.github/workflows/' + WORKFLOWS[1])
        with self.assertRaisesRegex(ValueError, 'incomplete'):
            self.evidence()

    def test_symlink_workflow_rejected(self):
        self.change_main('.github/workflows/' + WORKFLOWS[0], mode='symlink')
        with self.assertRaisesRegex(ValueError, 'invalid observer tree entry'):
            self.evidence()

    def test_dirty_checkout_rejected(self):
        self.write('tools/ruc/reader.py', 'dirty\n')
        with self.assertRaisesRegex(ValueError, 'dirty'):
            self.evidence()

    def test_wrong_workflow_event_and_checkout_rejected(self):
        for overrides in ({'workflow_sha': self.stable}, {'checkout': self.main},
                          {'workflow_ref': REF.replace('main', 'topic')},
                          {'workflow_ref': REF.replace('MeteoMartini/MID', 'other/MID')}):
            with self.subTest(overrides=overrides), self.assertRaises(ValueError):
                self.evidence(**overrides)

    def test_invalid_profiles_rejected(self):
        for key, value in (('schema', 'invented'), ('workflowSha', self.stable),
                           ('workflowRef', []), ('stableProfile', {}),
                           ('workflowProfile', {'tools/ruc': '0' * 40})):
            p = deepcopy(self.evidence())
            p[key] = value
            with self.subTest(key=key), self.assertRaises(ValueError):
                validate_proof(p, self.stable, self.main, self.stable)

    def test_status_and_original_head_archive_binding(self):
        p = self.evidence()
        d = self.root / 'directory.jsonl'
        d.write_text(json.dumps(directory())+'\n')
        data = classify(event_id=42, attempt=1, lineage_ready='true',
                        checkout_sha=self.stable, main_sha=self.main, stable_sha=self.stable,
                        directory=d, readback=self.root/'absent.json', lineage_proof=p)
        self.assertTrue(data['directoryObserved'])
        self.assertFalse(data['productionSloAuthorized'])
        self.assertFalse(data['publicationAuthorized'])
        self.assertFalse(data['gribHeaderOrValuesVerified'])
        z = artifact(self.root, with_readback=False, edits=data)
        self.assertEqual(read_artifact(z)['workflowSha'], self.main)
        for manifest in (None, [{'runId':42,'runAttempt':1}],
                         [{'runId':42,'runAttempt':1,'headSha':self.stable}]):
            with self.subTest(manifest=manifest), self.assertRaisesRegex(ValueError, 'original workflow head'):
                bundle([z], TIME, manifest)
        m, dirs, reads = bundle([z], TIME, [{'runId':42,'runAttempt':1,'headSha':self.main}])
        self.assertEqual(m['profileBoundObservedAppDriftRuns'], 1)
        self.assertEqual(m['profileBoundObservedRuns'], 1)
        self.assertEqual(len(dirs),1)
        self.assertFalse(m['productionSloAuthorized'])

    def collector_fixture(self, digest=True):
        proof = self.evidence()
        path = artifact(self.root, with_readback=False, edits={
            'schema':'mid.ruc.observer-execution.v2', 'checkoutSha':self.stable,
            'mainSha':self.main, 'stableSha':self.stable, 'lineageProof':proof})
        raw = path.read_bytes()
        meta = github_artifact(data=raw, workflow_run={'id':42, 'head_sha':self.main, 'head_branch':'main'})
        if not digest:
            meta.pop('digest')
        return Reader(runs=[run(head_sha=self.main)], artifacts={42:[meta]}, zips={111:raw})

    def test_collector_v2_original_digest_and_run_head(self):
        m = collect(self.collector_fixture(), cutoff_utc=CUTOFF, output_dir=self.root/'report')
        self.assertEqual(m['profileBoundObservedAppDriftRuns'],1)
        self.assertTrue(m['observerRunRecords'][0]['archiveDigestVerified'])

    def test_collector_v2_no_announced_digest_rejected(self):
        with self.assertRaisesRegex(ValueError, 'digest'):
            collect(self.collector_fixture(False), cutoff_utc=CUTOFF, output_dir=self.root/'report')
        self.assertFalse((self.root/'report').exists())

    def test_archive_cannot_attest_observer(self):
        p = self.evidence(workflow_ref=ARCHIVE)
        with self.assertRaisesRegex(ValueError, 'archive workflow'):
            classify(event_id=42, attempt=1, lineage_ready='true', checkout_sha=self.stable,
                     main_sha=self.main, stable_sha=self.stable, directory=self.root/'absent',
                     readback=self.root/'rb', lineage_proof=p)

    def test_missing_directory_not_counted(self):
        p = self.evidence()
        x = classify(event_id=42, attempt=1, lineage_ready='true', checkout_sha=self.stable,
                     main_sha=self.main, stable_sha=self.stable, directory=self.root/'absent',
                     readback=self.root/'rb', lineage_proof=p)
        z = artifact(self.root, with_directory=False, with_readback=False, edits=x)
        m, _, _ = bundle([z], TIME, [{'runId':42,'runAttempt':1,'headSha':self.main}])
        self.assertEqual(m['profileBoundObservedAppDriftRuns'],0)
        self.assertEqual(m['profileBoundObservedRuns'],0)

if __name__ == '__main__':
    unittest.main()
