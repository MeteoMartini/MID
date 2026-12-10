import io
import stat
import unittest
import zipfile
from historical_artifact_audit import checked_zip, parse, safe


def archive(name='file', data=b'abc', mode=stat.S_IFREG | 0o644):
    out = io.BytesIO()
    info = zipfile.ZipInfo(name)
    info.external_attr = mode << 16
    with zipfile.ZipFile(out, 'w') as z:
        z.writestr(info, data)
    return out.getvalue()


class HistoricalArtifactAuditTests(unittest.TestCase):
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
