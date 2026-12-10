from pathlib import Path
import tempfile
import unittest
from git_tree_zip_parity import Rejected
from git_tree_source import compare_prepared, materialize, source_identity
import test_git_tree_zip_parity as fixtures


class SourceTests(unittest.TestCase):
    def setUp(self):
        self.fixture = fixtures.ParityTests('test_exact_parity_no_authorization')
        self.fixture.setUp()
        self.addCleanup(self.fixture.doCleanups)
        self.root = self.fixture.root

    def no_exec(self):
        (self.root / 'tools/executable.sh').chmod(0o644)
        self.fixture.merge = self.fixture.commit('no executable bits')

    def test_exact_effective_parity_with_tracked_dist(self):
        self.no_exec()
        (self.root / 'dist').mkdir(); (self.root / 'dist/old.js').write_text('stale')
        self.fixture.merge = self.fixture.commit('tracked output')
        report = compare_prepared(self.root, self.fixture.merge, self.fixture.package())
        self.assertTrue(report['effectivePreparedParity']); self.assertFalse(report['releaseAuthorized'])
        self.assertFalse(report['reuseAuthorized']); self.assertFalse(report['signatureVerified'])
        self.assertEqual(report['effectivePaths'], 10)
        self.assertEqual(report['legacyArchive']['regeneratedDistPaths'], 1)

    def test_executable_bit_loss_rejects_effective_parity(self):
        with self.assertRaisesRegex(Rejected, 'effective executable-mode mismatch'):
            compare_prepared(self.root, self.fixture.merge, self.fixture.package())

    def test_materializes_git_mode_and_workflows(self):
        with tempfile.TemporaryDirectory() as out:
            result = materialize(self.root, self.fixture.merge, out)
            self.assertTrue((Path(out) / 'tools/executable.sh').stat().st_mode & 0o111)
            self.assertTrue((Path(out) / '.github/workflows/test.yml').exists())
            self.assertEqual(result['transport'], 'git-tree-v2'); self.assertFalse(result['releaseAuthorized'])

    def test_destination_inside_checkout(self):
        out = self.root / 'scratch'; out.mkdir()
        with self.assertRaisesRegex(Rejected, 'inside Git checkout'):
            materialize(self.root, self.fixture.merge, out)

    def test_nonempty_destination(self):
        with tempfile.TemporaryDirectory() as out:
            (Path(out) / 'existing').touch()
            with self.assertRaisesRegex(Rejected, 'empty scratch'):
                materialize(self.root, self.fixture.merge, out)

    def test_identity_binds_source_changes(self):
        a = source_identity(self.root, self.fixture.merge)
        (self.root / 'src/a.ts').write_text('changed')
        b = source_identity(self.root, self.fixture.commit('changed'))
        self.assertNotEqual(a['sourceInventorySha256'], b['sourceInventorySha256'])
        self.assertNotEqual(a['sourceTreeSha'], b['sourceTreeSha'])

    def test_identity_excludes_dist_but_commit_remains_bound(self):
        a = source_identity(self.root, self.fixture.merge)
        (self.root / 'dist').mkdir(); (self.root / 'dist/old.js').write_text('stale')
        b = source_identity(self.root, self.fixture.commit('output'))
        self.assertEqual(a['sourceInventorySha256'], b['sourceInventorySha256'])
        self.assertNotEqual(a['sourceCommitSha'], b['sourceCommitSha'])
        self.assertNotEqual(a['sourceTreeSha'], b['sourceTreeSha'])


# Avoid unittest collecting imported fixture tests a second time.
