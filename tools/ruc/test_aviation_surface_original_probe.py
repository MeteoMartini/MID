"""Synthetic unit/seam QA only. No real DWD file or ecCodes qualification."""
import bz2
from datetime import datetime, timezone
import json
from pathlib import Path
import sys
import tempfile
import types
import unittest
from unittest.mock import patch

import numpy as np
import aviation_surface_original_probe as p

RUN = int(datetime(2026, 12, 11, 0, tzinfo=timezone.utc).timestamp() * 1000)
OLD = RUN - 3 * p.HOUR
HASH = 'a' * 64
CONTRACT_SHA = 'b' * 64
GRID = ['c6b12daa91ad64045b26c1b6452a2a20', 47, 1, p.NATIVE_POINTS]


def policy(field):
    # DWD-documented field identity, synthetic levels/ranges; NOT original calibration.
    identities = {'VIS': ([0, 19, 0], 1, 255), 'CEILING': ([0, 6, 13], 2, 101),
                  'WW': ([0, 19, 25], 1, 255), 'HSURF': ([0, 3, 6], 1, 101)}
    parameter, first, second = identities[field]
    return {'parameter': parameter, 'firstSurface': [first, '0'], 'secondSurface': [second, None],
            'levelType': 'surface', 'sourceUnit': '1' if field == 'WW' else 'm',
            'semanticUnit': p.SEMANTIC_UNITS[field], 'min': 0 if field in ('VIS', 'WW') else -500,
            'max': 99 if field == 'WW' else 100000, 'excludedFiniteValues': []}


def source_url(field, source_run=RUN, model='icon-d2', lead=0):
    stamp = p.utc_ms(source_run).strftime('%Y-%m-%dT%H%%3A00')
    return f'https://opendata.dwd.de/weather/nwp/v1/m/{model}/p/{field}/r/{stamp}/s/PT{lead:03d}H00M.grib2'


def fixture():
    coords = {'latitude': {'path': 'lat', 'sha256': p.digest(b'lat')},
              'longitude': {'path': 'lon', 'sha256': p.digest(b'lon')}}
    contract = {'schema': 'mid.aviation-surface-calibration.reference.v1', 'model': 'icon-d2',
                'gridSha256': HASH, 'gridIdentity': GRID.copy(), 'coordinateSourceSha256': {a: x['sha256'] for a, x in coords.items()},
                'fields': {f: policy(f) for f in p.FIELDS}, 'ceilingSemantics': 'numeric-base-only',
                'calibrationEvidenceSha256': 'c' * 64}
    request = {'schema': 'mid.aviation-surface-original-input.v1', 'model': 'icon-d2', 'runMs': RUN,
               'validMs': RUN, 'gridSha256': HASH, 'cellCount': p.NATIVE_POINTS, 'nativeCoordinates': coords,
               'fields': {f: {'path': f, 'sha256': p.digest(f.encode()), 'sourceUrl': source_url(f, OLD if f == 'HSURF' else RUN),
                              'sourceRunMs': OLD if f == 'HSURF' else RUN} for f in p.FIELDS}}
    return request, contract


def fake_grib():
    # Minimal framing fixture, intentionally NOT a real GRIB message.
    return b'GRIB' + bytes([0, 0, 0, 2]) + (20).to_bytes(8, 'big') + b'7777'


class SourceProbeTests(unittest.TestCase):
    def test_exact_pins_and_bounded_reads(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'data'; path.write_bytes(b'1234')
            self.assertEqual(p.pinned_read(path, p.digest(b'1234'), 4), b'1234')
            for pin, limit in [(HASH, 4), ('', 4), (p.digest(b'1234'), 3)]:
                with self.assertRaises(ValueError): p.pinned_read(path, pin, limit)

    def test_pinned_json_duplicate_and_nonfinite_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'data'
            for raw in [b'{"a":1,"a":2}', b'{"a":NaN}', b'{"a":Infinity}']:
                path.write_bytes(raw)
                with self.assertRaises(ValueError): p.pinned_json(path, p.digest(raw))

    def test_root_escape_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            parent = Path(d); root = parent / 'root'; root.mkdir(); (parent / 'outside').write_text('x')
            (root / 'inside').write_text('x'); (root / 'escape').symlink_to(parent / 'outside')
            self.assertEqual(p.safe_source_path(root, 'inside'), root / 'inside')
            for name in ['../outside', str(parent / 'outside'), 'escape']:
                with self.assertRaises(ValueError): p.safe_source_path(root, name)

    def test_single_grib_framing_and_bzip(self):
        raw = fake_grib()
        self.assertEqual(p.single_grib2(raw, False), raw)
        self.assertEqual(p.single_grib2(bz2.compress(raw), True), raw)
        for bad in [raw + raw, raw[:-1], raw[:7] + b'\x01' + raw[8:], b'JUNK' + raw[4:]]:
            with self.assertRaises(ValueError): p.single_grib2(bad, False)
        for bad in [bz2.compress(raw) + bz2.compress(raw), bz2.compress(raw)[:-4], bz2.compress(raw) + b'JUNK']:
            with self.assertRaises((ValueError, OSError, EOFError)): p.single_grib2(bad, True)

    def test_exact_source_url_and_model_identity(self):
        run = p.utc_ms(RUN)
        p.validate_source_url(source_url('VIS'), 'icon-d2', 'VIS', run, run, 0)
        p.validate_source_url(source_url('VIS', model='icon-d2-ruc'), 'icon-d2-ruc', 'VIS', run, run, 0)
        legacy = 'https://opendata.dwd.de/weather/nwp/icon-d2/grib/00/vis/icon-d2_germany_icosahedral_single-level_2026121100_000_2d_vis.grib2.bz2'
        p.validate_source_url(legacy, 'icon-d2', 'VIS', run, run, 0)
        for url in [legacy.replace('icosahedral','regular-lat-lon'), legacy.replace('opendata.dwd.de','example.com'), legacy+'?x=1', source_url('VIS',model='icon-d2-ruc'),source_url('VIS',lead=1),source_url('WW'),source_url('VIS',OLD)]:
            with self.assertRaises(ValueError): p.validate_source_url(url, 'icon-d2', 'VIS', run, run, 0)

    def test_static_terrain_keeps_actual_source_run(self):
        request, contract = fixture()
        self.assertEqual(p.validate_inputs(request, contract), (p.utc_ms(RUN), p.utc_ms(RUN)))
        old = p.utc_ms(OLD)
        url = f'https://opendata.dwd.de/weather/nwp/icon-d2/grib/00/hsurf/icon-d2_germany_icosahedral_time-invariant_{old:%Y%m%d%H}_000_0_hsurf.grib2.bz2'
        p.validate_source_url(url, 'icon-d2', 'HSURF', p.utc_ms(RUN), old, 0)
        request['fields']['HSURF']['sourceRunMs'] = RUN + p.HOUR
        with self.assertRaises(ValueError): p.validate_inputs(request, contract)

    def test_field_and_run_drift_rejected(self):
        for key, value in [('model','icon-d2-ruc'), ('cellCount', 542039), ('gridSha256','d'*64),('validMs',RUN+18*p.HOUR),('runMs',RUN+p.HOUR)]:
            request, contract = fixture(); request[key] = value
            with self.assertRaises(ValueError): p.validate_inputs(request, contract)
        request, contract = fixture(); request['fields']['VIS']['sourceRunMs'] = OLD
        with self.assertRaises(ValueError): p.validate_inputs(request, contract)

    def test_coordinates_and_contract_required(self):
        request, contract = fixture(); request['nativeCoordinates']['latitude']['sha256'] = HASH
        with self.assertRaises(ValueError): p.validate_inputs(request, contract)
        request, contract = fixture(); contract['ceilingSemantics'] = 'clear-sky-by-sentinel'
        with self.assertRaises(ValueError): p.validate_inputs(request, contract)
        request, contract = fixture(); request['fields'].pop('CEILING')
        with self.assertRaises(ValueError): p.validate_inputs(request, contract)

    def test_documented_identity_cannot_be_overridden_by_calibration(self):
        for field in p.FIELDS:
            for component in ('parameter', 'firstSurface', 'secondSurface'):
                request, contract = fixture()
                pol = contract['fields'][field]
                pol[component][0] = 123
                with self.subTest(field=field, component=component), self.assertRaises(ValueError):
                    p.validate_inputs(request, contract)

    def test_explicit_missing_field_allowed(self):
        request, contract = fixture(); request['fields']['CEILING'] = None
        self.assertEqual(p.validate_inputs(request, contract), (p.utc_ms(RUN), p.utc_ms(RUN)))

    def test_mask_preserves_true_zero_and_exact_float64(self):
        v = 8000.00000000001
        _, row = p.normalize_plane('VIS', policy('VIS'), [0, 9999, v, 9999], 1, [1,0,1,1], 4)
        self.assertEqual(row.dtype, np.dtype('<f8')); self.assertEqual(row[0], 0); self.assertTrue(np.isnan(row[1])); self.assertEqual(row[2], v); self.assertEqual(row[3], 9999)

    def test_bitmap_shape_values_and_nonfinite_guards(self):
        for values, bitmap_present, bits in [([1,2], 1, [1]), ([1,2], 1, [1,2]), ([np.nan,2],1,[1,1]), ([np.inf,2],0,None), ([1,2],0,[1,1]), ([1,2],2,None)]:
            with self.assertRaises(ValueError): p.normalize_plane('VIS',policy('VIS'),values,bitmap_present,bits,2)
        _, row = p.normalize_plane('VIS',policy('VIS'),[np.inf,2],1,[0,1],2)
        self.assertTrue(np.isnan(row[0])); self.assertEqual(row[1],2)

    def test_all_missing_explicit_no_data(self):
        _, row = p.normalize_plane('VIS',policy('VIS'),[9999,9999],1,[0,0],2)
        self.assertTrue(np.isnan(row).all())

    def test_ceiling_sentinel_only_under_independent_contract(self):
        pol = policy('CEILING'); pol['excludedFiniteValues'] = [99999]
        bitmap_row, row = p.normalize_plane('CEILING',pol,[0,99999,1500],0,None,3)
        self.assertEqual(bitmap_row[1],99999); self.assertEqual(row[0],0); self.assertTrue(np.isnan(row[1])); self.assertEqual(row[2],1500)
        pol['excludedFiniteValues'] = [0]
        with self.assertRaises(ValueError): p.normalize_plane('CEILING',pol,[0],0,None,1)

    def test_no_hidden_unit_conversion_or_unqualified_ww(self):
        for field, unit in [('VIS','km'),('CEILING','ft'),('HSURF','km'),('WW','m')]:
            pol = policy(field); pol['sourceUnit'] = unit
            with self.assertRaises(ValueError): p.validate_field_policy(field,pol)
        for v in [-1, 100, 45.5]:
            with self.assertRaises(ValueError): p.normalize_plane('WW',policy('WW'),[v],0,None,1)
        _, row = p.normalize_plane('WW',policy('WW'),[0,45,99],0,None,3)
        np.testing.assert_array_equal(row,[0,45,99])

    def test_below_sea_level_preserved(self):
        _, row = p.normalize_plane('HSURF',policy('HSURF'),[-20,0,100],0,None,3)
        np.testing.assert_array_equal(row,[-20,0,100])

    def test_field_policy_outside_range_rejected(self):
        for field, value in [('VIS',-1),('VIS',1e7),('CEILING',1e7)]:
            with self.assertRaises(ValueError): p.normalize_plane(field,policy(field),[value],0,None,1)
        pol = policy('VIS'); pol['excludedFiniteValues'] = [9999]
        with self.assertRaises(ValueError): p.validate_field_policy('VIS',pol)

    def test_ecCodes_seam_metadata_and_bitmap_guard_calls(self):
        from decimal import Decimal
        run = p.utc_ms(RUN)
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / 'fixture.grib2'; raw = fake_grib(); path.write_bytes(raw)
            fake_eccodes = types.ModuleType('eccodes'); fake_header = types.ModuleType('grib_metadata'); fake_inventory = types.ModuleType('pilot_dwd_domain_inventory')
            handle = object(); calls = iter([handle,None]); released=[]; validated=[]; coordinate_checks=[]
            fake_eccodes.codes_grib_new_from_file=lambda _:next(calls)
            fake_eccodes.codes_get=lambda _g,k:{'units':'m','stepType':'instant','startStep':'0','endStep':'0'}[k]
            fake_eccodes.codes_get_long=lambda _g,k:{'bitmapPresent':1,'stepUnits':1}[k]
            fake_eccodes.codes_get_array=lambda _g,k:[0,9999] if k=='values' else [1,0]
            fake_eccodes.codes_release=lambda g:released.append(g)
            grid = ['c6b12daa91ad64045b26c1b6452a2a20',47,1,2]
            fake_header.inspect_grib_header=lambda g,expected:(run,(0,19,0,'surface',0,(1,Decimal(0)),(255,None),None,tuple(grid),'unstructured_grid',2))
            fake_header.validate_time_window=lambda *args:validated.append(args)
            fake_inventory.assert_bitmap_decoding=lambda *args:validated.append(args)
            fake_inventory.native_coordinates=lambda *args:(coordinate_checks.append(args) or (np.array([50,51]),np.array([7,8]),{'synthetic':True}))
            with patch.dict(sys.modules,{'eccodes':fake_eccodes,'grib_metadata':fake_header,'pilot_dwd_domain_inventory':fake_inventory}):
                row, ev, coords = p.decode_original(path,p.digest(raw),'VIS',policy('VIS'),run,run,grid,{},Path(d),True)
            self.assertEqual(row[0],0); self.assertTrue(np.isnan(row[1])); self.assertEqual(ev['bitmapMissingPoints'],1); self.assertEqual(ev['realZeroPoints'],1)
            self.assertEqual(len(validated),2); self.assertEqual(len(coordinate_checks),1); self.assertEqual(released,[handle]); self.assertEqual(coords,{'synthetic':True})

    def test_export_is_atomic_and_refuses_existing_destination(self):
        request, contract = fixture()
        with tempfile.TemporaryDirectory() as d:
            root = Path(d); (root/'lat').write_bytes(b'lat'); (root/'lon').write_bytes(b'lon')
            for f in p.FIELDS: (root/f).write_bytes(f.encode())
            out = root/'result'
            def decode(path, raw_sha, field, policy, run, valid, grid, coords, root, check):
                if field=='CEILING': raise ValueError('synthetic decode failure')
                return np.zeros(p.NATIVE_POINTS,dtype='<f8'), {'synthetic':True}, {'synthetic':True} if check else None
            with patch.object(p,'decode_original',side_effect=decode):
                with self.assertRaises(ValueError): p.export_hour(root,out,request,contract,CONTRACT_SHA)
            self.assertFalse(out.exists()); self.assertFalse(any(root.glob('.aviation-shadow-*')))
            out.mkdir()
            with self.assertRaises(ValueError): p.export_hour(root,out,request,contract,CONTRACT_SHA)

    def test_export_receipt_and_float64_plane_digests(self):
        request, contract = fixture(); request['fields']['CEILING']=None
        with tempfile.TemporaryDirectory() as d:
            root = Path(d); (root/'lat').write_bytes(b'lat'); (root/'lon').write_bytes(b'lon')
            for f in p.FIELDS: (root/f).write_bytes(f.encode())
            def decode(path, raw_sha, field, policy, run, valid, grid, coords, root, check):
                row=np.zeros(p.NATIVE_POINTS,dtype='<f8'); row[0]=np.nan; row[1]=0
                return row, {'synthetic':True}, {'synthetic':True} if check else None
            out=root/'result'
            with patch.object(p,'decode_original',side_effect=decode): receipt=p.export_hour(root,out,request,contract,CONTRACT_SHA)
            raw=(out/'manifest.json').read_bytes(); m=json.loads(raw)
            self.assertEqual(receipt['manifestSha256'],p.digest(raw)); self.assertFalse(receipt['releaseAuthorized']); self.assertIsNone(m['fields']['CEILING']); self.assertFalse((out/'CEILING.f64le').exists())
            self.assertEqual(m['fields']['HSURF']['validMs'],OLD)
            for f in ('VIS','WW','HSURF'):
                b=(out/f'{f}.f64le').read_bytes(); self.assertEqual(len(b),p.NATIVE_POINTS*8); self.assertEqual(m['fields'][f]['decodedSha256'],p.digest(b)); self.assertTrue(np.isnan(np.frombuffer(b,dtype='<f8')[0]))


if __name__ == '__main__': unittest.main()
