import io
import stat
import unittest
import zipfile
import copy
import hashlib
import json
from historical_artifact_audit import checked_zip, parse, safe, validate_manifest


def archive(name='file', data=b'abc', mode=stat.S_IFREG | 0o644):
    out = io.BytesIO()
    info = zipfile.ZipInfo(name)
    info.external_attr = mode << 16
    with zipfile.ZipFile(out, 'w') as z:
        z.writestr(info, data)
    return out.getvalue()


class HistoricalArtifactAuditTests(unittest.TestCase):
    def test_original_canonical_manifest_validation(self):
        digest=lambda b: hashlib.sha256(b).hexdigest()
        files=[{'path':p,'bytes':len(b),'sha256':digest(b)} for p,b in [('index.html',b'MID'),('version.json',b'{}')]]
        identity={'schema':'mid.web-build-identity.v1','sourceGitSha':'a'*40,'version':'0.9.85.598','builtAtUtc':'2026-12-10T18:00:00.000Z','assetCount':2,
                  'assetsSha256':digest(''.join(f['path']+'\0'+f['sha256']+'\n' for f in files).encode())}
        raw=(json.dumps(identity,indent=2)+'\n').encode()
        files.append({'path':'mid-build-identity.json','bytes':len(raw),'sha256':digest(raw)})
        manifest={'schema':'mid.build-parity.v1','releaseAuthorized':False,
                  'inputs':{'sourceSha':'a'*40,'treeSha':'c'*40,'lockSha':'b'*64,'environmentSha':'b'*64,'node':'v22.23.5','npm':'10.9.9','platform':'linux','arch':'x64','image':'20261210.1'},
                  'files':files,'identity':identity}
        validate_manifest(manifest)
        def mutate(x,key):
            if key=='lock': x['inputs']['lockSha']='bad'
            elif key=='source': x['identity']['sourceGitSha']='c'*40
            elif key=='extra': x['inputs']['unrecorded']='bad'
            elif key=='missing': x['files'].pop(0)
            elif key=='duplicate': x['files'].append(x['files'][0])
            elif key=='time': x['identity']['builtAtUtc']='yesterday'
            elif key=='fingerprint': x['identity']['assetsSha256']='f'*64
        for key in ['lock','source','extra','missing','duplicate','time','fingerprint']:
            with self.subTest(key=key), self.assertRaisesRegex(ValueError,'invalid canonical build manifest'):
                damaged=copy.deepcopy(manifest);mutate(damaged,key);validate_manifest(damaged)
    def test_strict_json(self):
        self.assertEqual(parse(b'{"a":1}'), {'a': 1})
        for bad in (b'{"a":1,"a":2}', b'{"a":NaN}', b'{"a":Infinity}'):
            with self.assertRaises(ValueError):
                parse(bad)

    def test_path_policy(self):
        self.assertTrue(safe('assets/index.js'))
        for bad in ('', '/file', '../file', 'a//b', 'a/./b', 'a/../b', 'a\\b', 'a/.git/x', 'a/node_modules/x', 'a\x00b'):
            self.assertFalse(safe(bad), bad)

    def test_zip_inventory_modes_and_bounds(self):
        self.assertEqual(checked_zip(archive(), {'file'}, 3), {'file': b'abc'})
        for raw, names, cap in ((archive(), {'other'}, 3), (archive(), {'file'}, 2),
                                (archive('../file'), {'../file'}, 3),
                                (archive(mode=stat.S_IFLNK | 0o777), {'file'}, 3),
                                (archive('folder/'), {'folder/'}, 3)):
            with self.assertRaises(ValueError):
                checked_zip(raw, names, cap)


if __name__ == '__main__':
    unittest.main()
