"""Lossless RUC gzip transport through real producers and unchanged readers.

Synthetic meteorology isolates transport. Real three-run GRIB/JS admission
remains mandatory in Source; these fixtures are never production evidence.
"""
import copy
import gzip
import hashlib
import json
import subprocess
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import numpy as np
import ruc_map_candidate as maps
import build_ruc_synoptic_fields as ruc
from build_synoptic_fields import COMPONENTS, write_fields
import test_ruc_map_candidate as map_fixtures


def canonical(index):
    result = copy.deepcopy(index)
    result.pop('candidateBytes', None)
    products = result.get('products', {})
    frame_lists = [v['frames'] for v in products.values()]
    if 'model' in result:
        frame_lists.append(result['model']['frames'])
    for frames in frame_lists:
        for ref in frames:
            ref.pop('bytes', None)
            ref.pop('sha256', None)
    return result


class LosslessRucGzipTests(unittest.TestCase):
    def readers(self, paths, expected):
        rows = []
        for path, raw in zip(paths, expected):
            wire = path.read_bytes()
            self.assertEqual(gzip.decompress(wire), raw)
            self.assertEqual(subprocess.check_output(['gzip', '-dc', str(path)]), raw)
            self.assertEqual(wire, gzip.compress(raw, compresslevel=1, mtime=0))
            rows.append({'path': str(path), 'bytes': len(raw),
                         'sha': hashlib.sha256(raw).hexdigest()})
        # Same standard Web-stream reader API as browsers plus independent
        # Node/zlib readback. This is not a real iOS/Chromium device claim.
        program = r"""
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const rows=JSON.parse(fs.readFileSync(0,'utf8'));
for(const row of rows){
 const wire=fs.readFileSync(row.path),raw=gunzipSync(wire);
 assert.equal(raw.length,row.bytes);
 assert.equal(createHash('sha256').update(raw).digest('hex'),row.sha);
 const web=Buffer.from(await new Response(new Blob([wire]).stream()
   .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 assert.deepEqual(web,raw);
}
const good=fs.readFileSync(rows[0].path),bad=Buffer.from(good);bad[bad.length-8]^=1;
for(const wire of [bad,good.subarray(0,good.length-3)]){
 assert.throws(()=>gunzipSync(wire));
 await assert.rejects(async()=>new Response(new Blob([wire]).stream()
   .pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
"""
        subprocess.run(['node', '--input-type=module', '-e', program],
                       input=json.dumps(rows), text=True, check=True, timeout=30)

    def test_all_28_hour_map_frames_match_legacy_decoded_bytes_and_metadata(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            source = map_fixtures.RucMapCandidateTests().fixture(root, 27)
            before = {p.name: p.read_bytes() for p in source.iterdir()}
            real = gzip.compress
            old_gzip = SimpleNamespace(compress=lambda raw, **kw:
                                       real(raw, compresslevel=9, mtime=0))
            with patch.object(maps, 'gzip', old_gzip):
                old = maps.build_candidate(source, root/'old')
            new = maps.build_candidate(source, root/'new')
            self.assertEqual(canonical(old), canonical(new))
            paths, decoded = [], []
            for kind in maps.PARAMETERS:
                for legacy, current in zip(old['products'][kind]['frames'],
                                           new['products'][kind]['frames']):
                    path = root/'new'/current['file']
                    wire = path.read_bytes()
                    self.assertEqual(hashlib.sha256(wire).hexdigest(), current['sha256'])
                    self.assertEqual(len(wire), current['bytes'])
                    paths.append(path)
                    decoded.append(gzip.decompress((root/'old'/legacy['file']).read_bytes()))
            self.assertEqual(len(paths), 166)
            self.readers(paths, decoded)
            self.assertEqual(before, {p.name: p.read_bytes() for p in source.iterdir()})

    def test_shared_writer_keeps_legacy_default_and_accepts_explicit_lossless_level(self):
        axes = np.linspace(47, 52.5, 12)
        values = {'t': 288.15, 'relhum': 80, 'fi': 560, 'pmsl': 1012,
                  'u': 30, 'v': 10}
        fields = {(3, field, level): np.full((12, 12), values[field])
                  for field, level in COMPONENTS}
        fields[(3, 't', 850)][0, 0] = np.nan
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            args = ('icon-eu', datetime(2026, 10, 7, 12, tzinfo=timezone.utc),
                    7, fields, axes, axes, (3,))
            old = write_fields(root/'old', *args)
            new = write_fields(root/'new', *args, gzip_level=1)
            raw = gzip.decompress((root/'old'/old[0]['file']).read_bytes())
            self.assertEqual((root/'old'/old[0]['file']).read_bytes(),
                             gzip.compress(raw, mtime=0))
            self.assertIsNone(json.loads(raw)['thetae'][0])
            self.readers([root/'new'/new[0]['file']], [raw])
            for level in (0, 10, True, 1.5):
                with self.assertRaisesRegex(ValueError, 'compression level'):
                    write_fields(root/'bad', *args, gzip_level=level)
            self.assertFalse((root/'bad').exists())

    def test_complete_ruc_composite_producer_keeps_all_original_payload_bytes(self):
        # Synthetic staged records; native GRIB identity checks are covered by
        # test_ruc_synoptic_fields and the mandatory genuine three-run gate.
        values = {'t': 288.15, 'relhum': 80, 'fi': 560, 'pmsl': 1012,
                  'u': 30, 'v': 10, 'clct': 90, 'ww': 95}
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            source = map_fixtures.RucMapCandidateTests().fixture(root, 27)
            meta = json.loads((source/'latest.json').read_bytes())
            lookup = (np.arange(144) % 9).astype('<u4').reshape(12, 12)
            lookup[lookup == 0] = 0xffffffff
            (source/'lookup.bin').write_bytes(lookup.tobytes())
            meta['grid'].update(nx=12, ny=12, dx=.5, dy=.5)
            meta['objects']['lookup.bin'].update(bytes=lookup.nbytes,
                sha256=hashlib.sha256(lookup.tobytes()).hexdigest())
            (source/'latest.json').write_text(json.dumps(meta))
            before = {p.name: p.read_bytes() for p in source.iterdir()}
            def stage(session, url, target, hours, label, **kw):
                target.mkdir(parents=True, exist_ok=True)
                names = [f'PT{h:03d}H00M.grib2' for h in range(28)]
                for name in names:
                    (target/name).write_bytes(b'explicit synthetic transport fixture')
                return names
            def decode(path, run, hour, component):
                return np.full(9, values[component[2]])
            real = gzip.compress
            old_gzip = SimpleNamespace(compress=lambda raw, **kw:
                real(raw, compresslevel=9, mtime=0), decompress=gzip.decompress)
            with patch.object(ruc, 'session', return_value=None), \
                 patch.object(ruc, 'stage_tree', side_effect=stage), \
                 patch.object(ruc, 'decode', side_effect=decode):
                with patch.object(ruc, 'gzip', old_gzip):
                    old = ruc.build(source, root/'stage', root/'old',
                                    plan=(ruc.COMPONENTS, []))
                new = ruc.build(source, root/'stage', root/'new',
                                plan=(ruc.COMPONENTS, []))
            self.assertEqual(canonical(old), canonical(new))
            paths = [root/'new'/f['file'] for f in new['model']['frames']]
            decoded = [gzip.decompress((root/'old'/f['file']).read_bytes())
                       for f in old['model']['frames']]
            self.assertEqual(len(paths), 28)
            for path, ref in zip(paths, new['model']['frames']):
                self.assertEqual(len(path.read_bytes()), ref['bytes'])
                self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), ref['sha256'])
            self.assertTrue(all(f['cloudWeather'] for f in new['model']['frames']))
            self.readers(paths, decoded)
            self.assertEqual(before, {p.name: p.read_bytes() for p in source.iterdir()})


if __name__ == '__main__':
    unittest.main()
