"""Synthetic seam tests for the cohort coordinator; no actual GRIB decoding."""
import copy
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

import aviation_surface_cohort as c


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def pin_json(path, obj):
    raw = json.dumps(obj, sort_keys=True).encode()
    path.write_bytes(raw)
    return {'path': path.name, 'sha256': digest(raw)}


class Probe:
    """Match the original probe's manifest and sparse evidence shape."""
    def __init__(self):
        self.calls = 0
        self.mutation = None

    def safe_source_path(self, root, rel):
        path = (root / rel).resolve(strict=True)
        if not path.is_relative_to(root):
            raise ValueError('escape')
        return path

    def pinned_read(self, path, sha, limit):
        raw = path.read_bytes()
        if digest(raw) != sha or not 0 < len(raw) <= limit:
            raise ValueError('pin')
        return raw

    def pinned_json(self, path, sha):
        return json.loads(self.pinned_read(path, sha, 1_000_000))

    def validate_inputs(self, req, contract):
        if req['model'] != contract['model'] or not c.keys(req['fields'], c.FIELDS):
            raise ValueError('invalid request')

    def export_hour(self, root, output, req, contract, sha):
        self.calls += 1
        output.mkdir()  # rejects retained previous output
        fields, ev = {}, {}
        for f, source in req['fields'].items():
            if source is None:
                fields[f] = None
                continue
            raw = b'\x00' * (8 * req['cellCount'])
            (output / (f + '.f64le')).write_bytes(raw)
            fields[f] = {'field': f, 'sourceSha256': source['sha256'], 'sourceRunMs': source['sourceRunMs'],
                         'sourceUrl': source['sourceUrl'], 'decodedSha256': digest(raw),
                         'validMs': source['sourceRunMs'] if f == 'HSURF' else req['validMs']}
            ev[f] = {'sourceSha256': source['sha256'], 'decodedBytes': len(raw)}
        m = {k: req[k] for k in ('model', 'runMs', 'validMs', 'gridSha256', 'cellCount')}
        m.update(schema='mid.aviation-surface-source.reference.v1', fields=fields,
                 qualificationContractSha256=sha, coordinateSourceSha256=contract['coordinateSourceSha256'])
        receipt = {'schema': 'mid.aviation-surface-original-shadow-evidence.v1', 'fields': ev,
                   'nativeCoordinateReadback': {a: {'sha256': h, 'gridIdentity': [str(v) for v in contract['gridIdentity']]}
                                                for a, h in contract['coordinateSourceSha256'].items()},
                   'qualificationContractSha256': sha, **{k: False for k in c.FALSE_FLAGS}}
        if self.mutation:
            self.mutation(output, m, receipt)
        receipt['manifestSha256'] = pin_json(output / 'manifest.json', m)['sha256']
        return receipt


class CohortTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.probe = Probe()
        self.contract = {'model': 'icon-d2-ruc', 'gridIdentity': ['grid', 47, 1, 2],
                         'coordinateSourceSha256': {'latitude': 'a' * 64, 'longitude': 'b' * 64}}
        self.plan = {'schema': 'mid.aviation-surface-cohort.reference.v1', 'model': self.contract['model'], 'runs': []}
        for i in range(3):
            run_ms = (100 + i) * c.HOUR
            run = {'runMs': run_ms, 'listed': {'VIS': [0, 1, 18], 'CEILING': [0], 'WW': None}, 'hours': []}
            for h in range(18):
                def source(f, t):
                    return {'sha256': digest(f'{f}-{run_ms}-{t}'.encode()), 'sourceRunMs': run_ms, 'sourceUrl': f'https://example.invalid/{f}/{t}'}
                req = {'model': self.plan['model'], 'runMs': run_ms, 'validMs': run_ms + h * c.HOUR, 'cellCount': 2,
                       'gridSha256': 'c' * 64, 'fields': {f: None for f in c.FIELDS}}
                if h <= 1:
                    req['fields']['VIS'] = source('VIS', h)
                    req['fields']['HSURF'] = source('HSURF', 0)
                if h == 0:
                    req['fields']['CEILING'] = source('CEILING', h)
                run['hours'].append(pin_json(self.root / f'{i}-{h}.json', req))
            self.plan['runs'].append(run)

    def replay(self):
        return c.replay_cohort(self.root, self.plan, 'd' * 64, self.contract, 'e' * 64, self.probe)

    def alter(self, i, h, mutate):
        path = self.root / self.plan['runs'][i]['hours'][h]['path']
        req = json.loads(path.read_bytes()); mutate(req)
        self.plan['runs'][i]['hours'][h] = pin_json(path, req)

    def test_partial_horizons_and_sparse_evidence(self):
        r = self.replay(); self.assertEqual(self.probe.calls, 6)
        self.assertTrue(all(not r[k] for k in c.FALSE_FLAGS))
        for row in r['runs']:
            self.assertEqual(row['decodedHours'], {'VIS': 2, 'CEILING': 1, 'WW': 0, 'HSURF': 2})
            self.assertFalse(row['full18HourPlaneInventory'])
            self.assertTrue(row['currentCycleTerrainForDynamicHours'])
            self.assertEqual(row['listed']['VIS'], [0, 1, 18])
            self.assertFalse(row['observedListingComplete'])
            self.assertEqual(row['boundary18Listed'], {'VIS': True, 'CEILING': False, 'WW': None})
            self.assertEqual(len(row['hours']), 18)
            self.assertIsNone(row['hours'][17]['manifestSha256'])
            self.assertIsNone(row['hours'][1]['fields']['CEILING'])

    def test_duplicate_or_nonconsecutive_cycles(self):
        for offset in (0, 2 * c.HOUR):
            p = copy.deepcopy(self.plan); p['runs'][1]['runMs'] = p['runs'][0]['runMs'] + offset
            with self.assertRaises(ValueError): c.validate_plan(p)

    def test_wrong_d2_cadence(self):
        self.plan['model'] = 'icon-d2'
        with self.assertRaises(ValueError): c.validate_plan(self.plan)

    def test_invalid_leads_and_repeated_pin(self):
        for leads in ([0, 0], [19], [1, 0], [True]):
            p = copy.deepcopy(self.plan); p['runs'][0]['listed']['VIS'] = leads
            with self.assertRaises(ValueError): c.validate_plan(p)
        self.plan['runs'][0]['hours'][1] = self.plan['runs'][0]['hours'][0]
        with self.assertRaises(ValueError): c.validate_plan(self.plan)

    def test_foreign_time_even_with_valid_pin(self):
        self.alter(0, 0, lambda req: req.update(validMs=req['validMs'] + c.HOUR))
        with self.assertRaisesRegex(ValueError, 'foreign model/run/hour'): self.replay()

    def test_missing_listed_field_rejected(self):
        self.alter(0, 0, lambda req: req['fields'].update(VIS=None))
        with self.assertRaisesRegex(ValueError, 'observed listing'): self.replay()

    def test_unlisted_field_rejected(self):
        self.plan['runs'][0]['listed']['VIS'] = [0]
        with self.assertRaisesRegex(ValueError, 'observed listing'): self.replay()

    def test_mixed_terrain_rejected(self):
        self.alter(0, 1, lambda req: req['fields']['HSURF'].update(sha256='f' * 64))
        with self.assertRaisesRegex(ValueError, 'Mixed terrain'): self.replay()

    def test_older_terrain_remains_unqualified(self):
        for h in (0, 1):
            self.alter(0, h, lambda req: req['fields']['HSURF'].update(sourceRunMs=req['runMs'] - c.HOUR))
        self.assertFalse(self.replay()['runs'][0]['currentCycleTerrainForDynamicHours'])

    def test_missing_terrain_remains_unqualified(self):
        self.alter(0, 1, lambda req: req['fields'].update(HSURF=None))
        self.assertFalse(self.replay()['runs'][0]['currentCycleTerrainForDynamicHours'])

    def test_tampered_decoded_plane(self):
        self.probe.mutation = lambda out, m, r: (out / 'VIS.f64le').write_bytes(b'x' * 16)
        with self.assertRaises(ValueError): self.replay()

    def test_foreign_coordinate_and_false_flag(self):
        self.probe.mutation = lambda out, m, r: r['nativeCoordinateReadback']['latitude'].update(sha256='f' * 64)
        with self.assertRaisesRegex(ValueError, 'coordinate readback'): self.replay()
        self.probe.mutation = lambda out, m, r: r.update(releaseAuthorized=True)
        with self.assertRaisesRegex(ValueError, 'elevated'): self.replay()

    def test_invented_absent_field(self):
        self.probe.mutation = lambda out, m, r: (out / 'WW.f64le').write_bytes(b'\x00' * 16)
        with self.assertRaisesRegex(ValueError, 'Invented'): self.replay()

    def test_all_dynamic_missing_is_not_current_terrain_qualification(self):
        self.plan['runs'][0]['listed'] = {f: [] for f in c.DYNAMIC}
        for h in (0, 1):
            self.alter(0, h, lambda req: req['fields'].update({f: None for f in c.DYNAMIC}))
        self.assertFalse(self.replay()['runs'][0]['currentCycleTerrainForDynamicHours'])


class OriginalExportSeamTests(unittest.TestCase):
    def test_existing_original_export_and_cohort_replay(self):
        import numpy as np
        from unittest.mock import patch
        import aviation_surface_original_probe as p
        from test_aviation_surface_original_probe import fixture, RUN

        with tempfile.TemporaryDirectory() as d, patch.object(p, 'NATIVE_POINTS', 3):
            root = Path(d).resolve()
            request, contract = fixture()
            contract['gridIdentity'][-1] = 3
            (root / 'lat').write_bytes(b'lat'); (root / 'lon').write_bytes(b'lon')
            plan = {'schema': 'mid.aviation-surface-cohort.reference.v1', 'model': 'icon-d2', 'runs': []}
            for i in range(3):
                run_ms = RUN + i * 3 * c.HOUR
                run = {'runMs': run_ms, 'listed': {'VIS': [0], 'CEILING': [], 'WW': []}, 'hours': []}
                for h in range(18):
                    req = copy.deepcopy(request)
                    req.update(runMs=run_ms, validMs=run_ms + h * c.HOUR, cellCount=3,
                               fields={f: None for f in c.FIELDS})
                    if h == 0:
                        for f in ('VIS', 'HSURF'):
                            stamp = p.utc_ms(run_ms).strftime('%Y-%m-%dT%H%%3A00')
                            raw = f'synthetic-{i}-{f}'.encode(); file = f'{i}-{f}.grib2'
                            (root / file).write_bytes(raw)
                            req['fields'][f] = {'path': file, 'sha256': p.digest(raw), 'sourceRunMs': run_ms,
                                                'sourceUrl': f'https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/{f}/r/{stamp}/s/PT000H00M.grib2'}
                    run['hours'].append(pin_json(root / f'{i}-{h}.json', req))
                plan['runs'].append(run)
            def decode(path, raw_sha, field, policy, source_run, expected_valid, grid, coords, root, check):
                p.pinned_read(path, raw_sha)
                row = np.array([0, np.nan, 2], dtype='<f8')
                ev = {'sourceSha256': raw_sha, 'decodedBytes': row.nbytes, 'normalizedMissingPoints': 1, 'realZeroPoints': 1}
                provenance = {axis: {'sha256': entry['sha256'], 'gridIdentity': [str(v) for v in grid]}
                              for axis, entry in coords.items()} if check else None
                return row, ev, provenance
            with patch.object(p, 'decode_original', side_effect=decode) as decoder:
                report = c.replay_cohort(root, plan, 'd' * 64, contract, 'e' * 64, p)
            self.assertEqual(decoder.call_count, 6)
            for run in report['runs']:
                self.assertEqual(run['decodedHours'], {'VIS': 1, 'CEILING': 0, 'WW': 0, 'HSURF': 1})
                self.assertTrue(run['currentCycleTerrainForDynamicHours'])
                self.assertEqual(run['hours'][0]['fields']['VIS']['evidence']['normalizedMissingPoints'], 1)
                self.assertEqual(run['hours'][0]['fields']['VIS']['evidence']['realZeroPoints'], 1)
                self.assertIsNone(run['hours'][0]['fields']['CEILING'])
                self.assertTrue(run['observedListingComplete'])
            self.assertFalse(report['releaseAuthorized'])


if __name__ == '__main__':
    unittest.main()
