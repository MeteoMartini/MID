import copy
import datetime as dt
import hashlib
import json
from pathlib import Path
import tempfile
import urllib.error
import unittest
from unittest.mock import Mock, patch

import data_plane as plane


class DataPlaneTests(unittest.TestCase):
    def test_native_archive_repo_is_bounded_and_legacy_default_is_preserved(self):
        import os
        entry = {'sha256': 'c' * 64, 'archive': {
            'id': 81, 'manifestSha256': 'c' * 64, 'digest': 'sha256:' + 'b' * 64,
            'runId': 7, 'attempt': 1}}
        actual = {'id': 81, 'digest': entry['archive']['digest'], 'expired': False,
                  'expires_at': (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=6)).isoformat(),
                  'workflow_run': {'id': 7}, 'name': 'mid-ruc-data-7-1'}
        response = Mock()
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=False)
        response.read.return_value = json.dumps(actual).encode()
        with patch.dict(os.environ, {'GITHUB_TOKEN': 'synthetic-only'}), patch.object(
                plane.urllib.request, 'urlopen', return_value=response) as opened:
            for repository in ('MeteoMartini/MID', 'MeteoMartini/MID-Data'):
                entry['archive']['repository'] = repository
                self.assertTrue(plane.archive_available(entry))
                self.assertEqual(opened.call_args.args[0].full_url,
                                 f'https://api.github.com/repos/{repository}/actions/artifacts/81')
            del entry['archive']['repository']
            self.assertTrue(plane.archive_available(entry))
            self.assertIn('/MeteoMartini/MID/', opened.call_args.args[0].full_url)
            opened.reset_mock()
            entry['archive']['repository'] = 'untrusted/repository'
            self.assertFalse(plane.archive_available(entry))
            opened.assert_not_called()

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.now = dt.datetime(2026, 12, 13, 16, 20, tzinfo=dt.timezone.utc)
        self.source = self.fixture('new', '2026-12-13T16:00')

    def fixture(self, name, run):
        source = self.root/name
        key = 'runs/'+name+'/values.bin'
        path = source/key
        path.parent.mkdir(parents=True)
        path.write_bytes(b'\x00\x80\xff\x7f\x00\x00')  # missing, extreme, real zero unchanged
        row = {'key': key, 'bytes': 6, 'sha256': plane.digest(path.read_bytes())}
        meta = {'schema': 'mid.dwd.ruc.grid.v2', 'storageProfile': 'pages-lossless-v1',
                'run': run, 'pages': {'objects': [row], 'publishedBytes': 6}}
        (source/'latest.json').write_bytes(plane.packed(meta))
        return source

    def stage(self, source=None, previous=None, fetch=None, output='site'):
        return plane.stage(source or self.source, self.root/output,
                           previous=previous, fetch=fetch, now=self.now)

    def old_site(self):
        old = self.fixture('old', '2026-12-13T15:00')
        self.stage(old, output='old-site')
        site = self.root/'old-site'
        raw = (site/'latest.json').read_bytes()
        pointer = json.loads(raw)
        immutable = (site/pointer['snapshot']['key']).read_bytes()
        previous = raw, immutable, json.loads(immutable)
        return previous, lambda key, *_: (site/key).read_bytes()

    def test_legacy_shape_and_raw_immutable_bytes_preserved(self):
        before = (self.source/'latest.json').read_bytes()
        result = self.stage()
        pointer = json.loads((self.root/'site/latest.json').read_bytes())
        self.assertEqual(pointer['dataContract'], 'ruc-schema-v1')
        self.assertEqual((self.root/'site'/pointer['snapshot']['key']).read_bytes(), before)
        self.assertEqual((self.source/'latest.json').read_bytes(), before)
        self.assertEqual((self.root/'site/runs/new/values.bin').read_bytes(), b'\x00\x80\xff\x7f\x00\x00')
        self.assertEqual(result['siteBytes'], sum(p.stat().st_size for p in (self.root/'site').rglob('*') if p.is_file()))
        self.assertFalse(result['appBuild'])

    def test_previous_objects_and_rollback_manifest_retained(self):
        previous, fetch = self.old_site()
        result = self.stage(previous=previous, fetch=fetch)
        self.assertEqual(result['retainedSnapshots'], 2)
        self.assertTrue((self.root/'site/runs/old/values.bin').is_file())
        self.assertEqual((self.root/'site/snapshots'/ (plane.digest(previous[1])+'.json')).read_bytes(), previous[1])

    def test_older_run_rejected_without_output(self):
        previous, fetch = self.old_site()
        self.now += dt.timedelta(hours=1)
        meta = json.loads((self.source/'latest.json').read_bytes())
        meta['run'] = '2026-12-13T14:00'
        (self.source/'latest.json').write_bytes(plane.packed(meta))
        with self.assertRaisesRegex(ValueError, 'older'):
            self.stage(previous=previous, fetch=fetch)
        self.assertFalse((self.root/'site').exists())

    def test_same_run_changed_manifest_rejected(self):
        previous, fetch = self.old_site()
        meta = json.loads((self.source/'latest.json').read_bytes())
        meta['run'] = previous[2]['run']
        (self.source/'latest.json').write_bytes(plane.packed(meta))
        with self.assertRaisesRegex(ValueError, 'same-run'):
            self.stage(previous=previous, fetch=fetch)

    def test_explicit_rollback_requires_exact_live_identity(self):
        previous,fetch=self.old_site()
        raw=self.source/'latest.json'
        meta=json.loads(raw.read_bytes());meta['run']='2026-12-13T14:00'
        raw.write_bytes(plane.packed(meta))
        with self.assertRaisesRegex(ValueError,'identity mismatch'):
            plane.stage(self.source,self.root/'wrong',previous=previous,fetch=fetch,now=self.now,rollback_expected='a'*64)
        proof=plane.stage(self.source,self.root/'rollback',previous=previous,fetch=fetch,now=self.now,rollback_expected=plane.digest(previous[1]))
        self.assertEqual(proof['run'],'2026-12-13T14:00')
        self.assertEqual(fetch('latest.json'),previous[0])

    def test_identical_republication_is_idempotent(self):
        self.stage(output='first')
        site = self.root/'first'
        raw = (site/'latest.json').read_bytes()
        immutable = (self.source/'latest.json').read_bytes()
        result = self.stage(previous=(raw, immutable, json.loads(immutable)), fetch=lambda key, *_: (site/key).read_bytes())
        self.assertEqual(result['retainedSnapshots'], 1)

    def test_stale_and_future_rejected(self):
        for offset in (dt.timedelta(hours=5), -dt.timedelta(minutes=30)):
            with self.subTest(offset=offset), self.assertRaisesRegex(ValueError, 'freshness'):
                plane.stage(self.source, self.root/'site', now=self.now+offset)

    def test_object_tampering_does_not_leave_partial_output(self):
        (self.source/'runs/new/values.bin').write_bytes(b'broken')
        with self.assertRaisesRegex(ValueError, 'integrity'):
            self.stage()
        self.assertFalse((self.root/'site').exists())

    def test_retained_object_tampering_rejected(self):
        previous, fetch = self.old_site()
        def altered(key, *args):
            return b'broken' if key.endswith('.bin') else fetch(key, *args)
        with self.assertRaisesRegex(ValueError, 'integrity'):
            self.stage(previous=previous, fetch=altered)

    def test_racing_pointer_rejected(self):
        previous, fetch = self.old_site()
        def racing(key, *args):
            return b'changed' if key == 'latest.json' else fetch(key, *args)
        with self.assertRaisesRegex(ValueError, 'changed while staging'):
            self.stage(previous=previous, fetch=racing)

    def test_capacity_never_drops_rollback_or_changes_live(self):
        previous, fetch = self.old_site()
        before = fetch('latest.json')
        with patch.object(plane, 'LIMIT', 10), self.assertRaisesRegex(ValueError, 'budget'):
            self.stage(previous=previous, fetch=fetch)
        self.assertEqual(fetch('latest.json'), before)
        self.assertFalse((self.root/'site').exists())

    def test_namespace_collision_rejected(self):
        previous, fetch = self.old_site()
        meta = json.loads((self.source/'latest.json').read_bytes())
        meta['pages']['objects'][0]['key'] = previous[2]['pages']['objects'][0]['key']
        meta['pages']['objects'][0]['sha256'] = 'a'*64
        (self.source/'latest.json').write_bytes(plane.packed(meta))
        with self.assertRaisesRegex(ValueError, 'collision'):
            self.stage(previous=previous, fetch=fetch)

    def test_capacity_eviction_requires_authenticated_original_archive(self):
        previous, fetch = self.old_site()
        manifest=json.loads((self.source/'latest.json').read_bytes())
        key=manifest['pages']['objects'][0]['key']
        data=b'x'*10000
        (self.source/key).write_bytes(data)
        manifest['pages']['objects'][0].update(bytes=len(data),sha256=plane.digest(data))
        manifest['pages']['publishedBytes']=len(data)
        (self.source/'latest.json').write_bytes(plane.packed(manifest))
        # A larger previous object makes two full snapshots exceed the cap.
        # Use the measured full result to place the cap one byte below it.
        full=self.stage(previous=previous,fetch=fetch,output='full')['siteBytes']
        with patch.object(plane,'LIMIT',full),self.assertRaisesRegex(ValueError,'budget'):
            self.stage(previous=previous,fetch=fetch)
        import os
        archive={'id':81,'manifestSha256':plane.digest(previous[1]),'digest':'sha256:'+'b'*64,'runId':7,'attempt':1}
        catalog=json.loads(fetch('catalog.json'));catalog['snapshots'][0]['archive']=archive
        (self.root/'old-site/catalog.json').write_bytes(plane.packed(catalog))
        actual={'id':81,'digest':archive['digest'],'expired':False,'expires_at':(dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=6)).isoformat(),'workflow_run':{'id':7},'name':'mid-ruc-data-7-1'}
        class Response:
            def __enter__(self):return self
            def __exit__(self,*_):pass
            def read(self):return json.dumps(actual).encode()
        checks=[]
        def authenticate(entry):
            checks.append(entry)
            return plane.archive_available(entry)
        with patch.object(plane,'LIMIT',full),patch.dict(os.environ,{'GITHUB_TOKEN':'synthetic-only'}),patch.object(plane.urllib.request,'urlopen',return_value=Response()):
            actual['expired']=True
            with self.assertRaisesRegex(ValueError,'budget'):
                plane.stage(self.source,self.root/'rejected',previous=previous,fetch=fetch,now=self.now,archive_check=authenticate)
            self.assertFalse((self.root/'rejected').exists());checks.clear();actual['expired']=False
            result=plane.stage(self.source,self.root/'site',previous=previous,fetch=fetch,now=self.now,archive_check=authenticate)
        self.assertEqual(len(checks),1)
        self.assertEqual(result['retainedSnapshots'],1)
        self.assertFalse((self.root/'site/runs/old/values.bin').exists())
        catalog=json.loads((self.root/'site/catalog.json').read_bytes())
        self.assertEqual(catalog['archivedSnapshots'][0]['sha256'],plane.digest(previous[1]))
        self.assertEqual(fetch('latest.json'),previous[0])

    def test_unsafe_duplicate_and_parent_keys_rejected(self):
        for key in ('../escape', 'runs/a/../escape', 'runs/a%2fescape', 'runs/a?query', 'runs/a\\b'):
            self.assertFalse(plane.safe_key(key))
        meta = json.loads((self.source/'latest.json').read_bytes())
        row = meta['pages']['objects'][0]
        for key in (row['key'], 'runs/new'):
            bad = copy.deepcopy(meta)
            bad['pages']['objects'].append(dict(row, key=key))
            bad['pages']['publishedBytes'] += row['bytes']
            with self.assertRaises(ValueError):
                plane.inventory(bad)

    def test_symlink_rejected(self):
        obj = self.source/'runs/new/values.bin'
        backup = self.root/'backup'
        obj.rename(backup)
        obj.symlink_to(backup)
        with self.assertRaisesRegex(ValueError, 'symlink'):
            self.stage()

    def test_unknown_schema_or_profile_rejected(self):
        original = json.loads((self.source/'latest.json').read_bytes())
        for key in ('schema', 'storageProfile'):
            meta = dict(original, **{key: 'unknown'})
            (self.source/'latest.json').write_bytes(plane.packed(meta))
            with self.assertRaisesRegex(ValueError, 'schema/profile'):
                self.stage()

    def test_public_pointer_binds_entire_legacy_manifest(self):
        self.stage()
        site = self.root/'site'
        read = lambda key, *_: (site/key).read_bytes()
        with patch.object(plane, 'read_public', side_effect=read):
            self.assertEqual(plane.previous_pointer()[2], json.loads((self.source/'latest.json').read_bytes()))
        pointer = json.loads(read('latest.json'))
        pointer['run'] = '2026-12-13T17:00'
        (site/'latest.json').write_bytes(plane.packed(pointer))
        with patch.object(plane, 'read_public', side_effect=read), self.assertRaisesRegex(ValueError, 'mismatch'):
            plane.previous_pointer()

    def test_transient_public_reads_retry_bounded_and_permission_errors_do_not(self):
        calls=[];delays=[]
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def geturl(self):return plane.BASE+'latest.json'
            def read(self,limit):return b'{}'
        def eventually(request,**_):
            calls.append(request.full_url)
            if len(calls)<3:raise urllib.error.HTTPError(request.full_url,503,'busy',{},None)
            return Response()
        self.assertEqual(plane.read_public('latest.json',fetcher=eventually,sleeper=delays.append),b'{}')
        self.assertEqual(len(calls),3);self.assertEqual(len(delays),2)
        for status,attempts in [(503,4),(403,1),(404,1)]:
            calls.clear();delays.clear()
            def fail(request,**_):
                calls.append(request.full_url)
                raise urllib.error.HTTPError(request.full_url,status,'failure',{},None)
            with self.assertRaises(urllib.error.HTTPError):plane.read_public('latest.json',fetcher=fail,sleeper=delays.append)
            self.assertEqual(len(calls),attempts);self.assertEqual(len(delays),attempts-1)

    def test_fast_public_readback_is_bound_to_exact_staged_identity(self):
        proof=self.stage();site=self.root/'site';proof['fastSha256']='a'*64
        with patch.object(plane,'read_public',side_effect=lambda key,*_: (site/key).read_bytes()):
            with self.assertRaisesRegex(ValueError,'Fast deployment identity'):plane.verify_public(proof)

    def test_public_root_wait_accepts_only_the_exact_successor(self):
        old, new = b'previous pointer', b'staged pointer'
        expected = {'previousRootSha256': plane.digest(old), 'rootSha256': plane.digest(new)}
        read = Mock(side_effect=[old, old, new])
        delays = []
        self.assertEqual(plane.await_public_root(expected, fetch=read, sleeper=delays.append), new)
        self.assertEqual(delays, [2, 4])
        self.assertEqual(read.call_count, 3)

        unknown = Mock(return_value=b'unknown pointer')
        with self.assertRaisesRegex(ValueError, 'unexpected public deployment root'):
            plane.await_public_root(expected, fetch=unknown, sleeper=self.fail)
        unknown.assert_called_once_with('latest.json')

        stuck = Mock(return_value=old)
        delays.clear()
        with self.assertRaisesRegex(ValueError, 'did not become visible'):
            plane.await_public_root(expected, fetch=stuck, sleeper=delays.append)
        self.assertEqual(sum(delays), 90)
        self.assertEqual(stuck.call_count, 7)

    def test_public_root_readback_binds_full_and_fast_pointer_bytes(self):
        proof = self.stage()
        site = self.root/'site'
        root = site/'latest.json'
        exact = root.read_bytes()
        proof.update(rootSha256=plane.digest(exact), previousRootSha256='a'*64)
        with patch.object(plane, 'read_public', side_effect=lambda key,*_: (site/key).read_bytes()):
            self.assertEqual(plane.verify_public(proof)['rootSha256'], plane.digest(exact))
            root.write_bytes(plane.packed({**json.loads(exact), 'fastSnapshot': {'proofSha256': 'b'*64}}))
            with self.assertRaisesRegex(ValueError, 'unexpected public deployment root'):
                plane.verify_public(proof)

    def test_readonly_public_recovery_verifies_all_bytes_and_rejects_tampering(self):
        proof=self.stage();site=self.root/'site'
        with patch.object(plane,'read_public',side_effect=lambda key,*_: (site/key).read_bytes()):
            report=plane.verify_public(proof)
            self.assertEqual(report['verifiedPublicBytes'],6)
            self.assertFalse(report['deploymentRepeated'])
            (site/'runs/new/values.bin').write_bytes(b'broken')
            with self.assertRaisesRegex(ValueError,'integrity'):plane.verify_public(proof)


if __name__ == '__main__':
    unittest.main()
