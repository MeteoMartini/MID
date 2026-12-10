from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import zipfile
from git_tree_zip_parity import compare, Rejected, ZIP, EXCLUDED_ROOTS

class ParityTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.git('init', '-q'); self.git('config', 'user.name', 'Fixture'); self.git('config', 'user.email', 'fixture@example.invalid')
        for name in ['package.json', 'package-lock.json', 'MID_BASELINE.json', 'MID_SOURCE_OF_TRUTH.md', 'src/a.ts', 'worker/a.js', 'public/a.txt', 'ios/a.swift', '.github/workflows/test.yml', 'tools/executable.sh']:
            p = self.root / name; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(name + '\n')
        (self.root / 'tools/executable.sh').chmod(0o755)
        self.merge = self.commit('source')
    def git(self, *args):
        return subprocess.check_output(['git','-C',str(self.root),*args],stderr=subprocess.PIPE).decode().strip()
    def commit(self, msg):
        self.git('add','-A'); self.git('commit','-qm',msg); return self.git('rev-parse','HEAD')
    def package(self, variant=None):
        with zipfile.ZipFile(self.root / ZIP, 'w', compression=zipfile.ZIP_DEFLATED) as z:
            for name in self.git('ls-files').splitlines():
                if name.split('/')[0] in EXCLUDED_ROOTS or name.split('/')[-1] == ZIP: continue
                if variant == 'missing' and name == 'src/a.ts': continue
                if variant == 'bytes' and name == 'src/a.ts':
                    info = zipfile.ZipInfo(name); info.create_system=3; info.external_attr=0o100644 << 16; z.writestr(info, b'X' * (self.root/name).stat().st_size); continue
                if variant == 'mode' and name == 'tools/executable.sh':
                    info = zipfile.ZipInfo(name); info.create_system=3; info.external_attr=0o100644 << 16; z.writestr(info, (self.root/name).read_bytes()); continue
                z.write(self.root/name, name)
            if variant == 'traversal': z.writestr('../evil', 'bad')
            if variant == 'extra': z.writestr('extra', 'bad')
            if variant == 'duplicate': z.write(self.root/'src/a.ts', 'src/a.ts')
        if variant == 'extra-commit': (self.root/'src/a.ts').write_text('drift')
        return self.commit('ZIP transport')
    def test_exact_parity_no_authorization(self):
        r=compare(self.root,self.merge,self.package()); self.assertTrue(r['contentParity']); self.assertFalse(r['releaseAuthorized']); self.assertEqual(r['archivePaths'],9)
    def test_missing(self):
        with self.assertRaises(Rejected): compare(self.root,self.merge,self.package('missing'))
    def test_bytes(self):
        with self.assertRaisesRegex(Rejected, 'content mismatch'): compare(self.root,self.merge,self.package('bytes'))
    def test_mode(self):
        with self.assertRaisesRegex(Rejected, 'executable-mode mismatch'): compare(self.root,self.merge,self.package('mode'))
    def test_traversal(self):
        with self.assertRaises(Rejected): compare(self.root,self.merge,self.package('traversal'))
    def test_extra(self):
        with self.assertRaises(Rejected): compare(self.root,self.merge,self.package('extra'))
    def test_duplicate(self):
        with self.assertRaises(Rejected): compare(self.root,self.merge,self.package('duplicate'))
    def test_extra_commit(self):
        with self.assertRaises(Rejected): compare(self.root,self.merge,self.package('extra-commit'))
    def test_floating_ref(self):
        with self.assertRaises(Rejected): compare(self.root,'HEAD',self.package())
    def test_symlink(self):
        (self.root/'src/link').symlink_to('a.ts'); self.merge=self.commit('symlink'); package=self.package()
        with self.assertRaises(Rejected): compare(self.root,self.merge,package)
    def test_dist_exclusion(self):
        (self.root/'dist').mkdir(); (self.root/'dist/a').write_text('tracked'); self.merge=self.commit('dist'); package=self.package()
        result=compare(self.root,self.merge,package); self.assertEqual(result['regeneratedDistPaths'],1); self.assertEqual(result['archivePaths'],9)
    def test_nested_zip_exclusion(self):
        (self.root/'src'/ZIP).write_text('tracked'); self.merge=self.commit('nested zip'); package=self.package()
        with self.assertRaises(Rejected): compare(self.root,self.merge,package)
    def test_nested_node_modules(self):
        (self.root/'src/node_modules').mkdir(); (self.root/'src/node_modules/a').write_text('tracked'); self.merge=self.commit('nested modules'); package=self.package()
        with self.assertRaises(Rejected): compare(self.root,self.merge,package)
    def test_archive_limit(self):
        package=self.package()
        with patch('git_tree_zip_parity.MAX_ARCHIVE',1), self.assertRaisesRegex(Rejected,'archive size limit'): compare(self.root,self.merge,package)
    def test_expansion_limit(self):
        package=self.package()
        with patch('git_tree_zip_parity.MAX_TOTAL',1), self.assertRaisesRegex(Rejected,'archive expansion limit'): compare(self.root,self.merge,package)
    def test_path_limit(self):
        package=self.package()
        with patch('git_tree_zip_parity.MAX_PATHS',1), self.assertRaisesRegex(Rejected,'too many Git paths'): compare(self.root,self.merge,package)
    def test_legacy_extractall_loses_executable_mode(self):
        self.package()
        with tempfile.TemporaryDirectory() as out, zipfile.ZipFile(self.root/ZIP) as archive:
            archive.extractall(out); self.assertFalse((Path(out)/'tools/executable.sh').stat().st_mode & 0o111)

if __name__ == '__main__': unittest.main()
