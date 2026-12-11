#!/usr/bin/env python3
"""Read-only aviation surface GRIB shadow adapter; NO RELEASE.

Reuses the repository's original GRIB header/time and CLAT/CLON/bitmap guards.
An independently pinned, calibrated field contract is mandatory. A supplied hash
is not an attestation of DWD authenticity, geometry, calibration or operational
fitness. Never infer clear sky from a bitmap or an uncalibrated finite sentinel.
No network, publication, workflow or existing producer mutation.
"""
from __future__ import annotations

import argparse
import bz2
from datetime import datetime, timezone
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import tempfile
from urllib.parse import unquote, urlsplit

import numpy as np

from aviation_surface_dwd_identity import require_documented_identity

FIELDS = ('VIS', 'CEILING', 'WW', 'HSURF')
SEMANTIC_UNITS = {'VIS': 'm', 'CEILING': 'm AMSL', 'WW': 'WMO code', 'HSURF': 'm AMSL'}
HOUR = 3_600_000
MAX_FILE_BYTES = 32_000_000
MAX_DECODED_BYTES = 64_000_000
NATIVE_POINTS = 542040


def digest(raw: bytes) -> str:
    return hashlib.sha256(raw).hexdigest()


def hash_ok(value):
    return isinstance(value, str) and re.fullmatch(r'[0-9a-f]{64}', value) is not None


def exact_keys(value, keys):
    return isinstance(value, dict) and set(value) == set(keys)


def utc_ms(value):
    if type(value) is not int or value < 0 or value % HOUR:
        raise ValueError('Expected exact UTC hour')
    return datetime.fromtimestamp(value // 1000, tz=timezone.utc)


def pinned_read(path, expected_hash, limit=MAX_FILE_BYTES):
    if not hash_ok(expected_hash):
        raise ValueError('Missing independent byte pin')
    with Path(path).open('rb') as f:
        raw = f.read(limit + 1)
    if not 0 < len(raw) <= limit or digest(raw) != expected_hash:
        raise ValueError('Pinned byte size or SHA-256 mismatch')
    return raw


def pinned_json(path, expected_hash):
    raw = pinned_read(path, expected_hash, 1_000_000)
    def unique(pairs):
        result = {}
        for k, v in pairs:
            if k in result:
                raise ValueError('Duplicate JSON member')
            result[k] = v
        return result
    return json.loads(raw, object_pairs_hook=unique,
                      parse_constant=lambda v: (_ for _ in ()).throw(ValueError('Nonfinite JSON constant')))


def safe_source_path(root, relative):
    if not isinstance(relative, str) or not relative or Path(relative).is_absolute():
        raise ValueError('Invalid source-relative path')
    p = (root / relative).resolve(strict=True)
    if not p.is_relative_to(root.resolve()) or not p.is_file():
        raise ValueError('Source outside pinned root')
    return p


def validate_source_url(url, model, field, model_run, source_run, lead):
    """Only exact legacy D2 native or v1 path shapes; not availability proof."""
    if not isinstance(url, str) or len(url) > 1024:
        raise ValueError('Invalid source URL')
    u = urlsplit(url)
    if u.scheme != 'https' or u.netloc != 'opendata.dwd.de' or u.query or u.fragment:
        raise ValueError('Foreign source origin')
    # URL is supplied by the pinned original inventory, never synthesized for download.
    legacy_kind = 'time-invariant' if field == 'HSURF' else 'single-level'
    suffix = f'_000_0_{field.lower()}' if field == 'HSURF' else f'_{lead:03d}_2d_{field.lower()}'
    legacy = (f'/weather/nwp/icon-d2/grib/{model_run:%H}/{field.lower()}/'
              f'icon-d2_germany_icosahedral_{legacy_kind}_{source_run:%Y%m%d%H}{suffix}.grib2.bz2')
    v1 = (f'/weather/nwp/v1/m/{model}/p/{field}/r/{source_run:%Y-%m-%dT%H:00}/s/'
          f'PT{lead:03d}H00M.grib2')
    if not ((model == 'icon-d2' and u.path == legacy) or unquote(u.path) == v1):
        raise ValueError('Source URL does not match model/field/UTC/native inventory')


def single_grib2(raw, compressed):
    """Bound bzip2 expansion and reject concatenated/trailing GRIB messages."""
    if compressed:
        decoder = bz2.BZ2Decompressor()
        message = decoder.decompress(raw, max_length=MAX_DECODED_BYTES + 1)
        if not decoder.eof or decoder.unused_data:
            raise ValueError('Incomplete, concatenated or over-budget bzip2 source')
    else:
        message = raw
    if not (20 <= len(message) <= MAX_DECODED_BYTES and message[:4] == b'GRIB'
            and message[7] == 2 and int.from_bytes(message[8:16], 'big') == len(message)
            and message[-4:] == b'7777'):
        raise ValueError('Not exactly one complete GRIB2 message')
    return message


def finite_number(v):
    return type(v) in (int, float) and math.isfinite(v)


def validate_field_policy(field, policy):
    required = ('parameter', 'firstSurface', 'secondSurface', 'levelType', 'sourceUnit',
                'semanticUnit', 'min', 'max', 'excludedFiniteValues')
    if not exact_keys(policy, required) or policy['semanticUnit'] != SEMANTIC_UNITS[field]:
        raise ValueError('Missing calibrated field policy')
    p = policy['parameter']
    if not isinstance(p, list) or len(p) != 3 or any(type(v) is not int or not 0 <= v <= 255 for v in p):
        raise ValueError('Invalid calibrated WMO identity')
    for surface in ('firstSurface', 'secondSurface'):
        v = policy[surface]
        if (not isinstance(v, list) or len(v) != 2 or type(v[0]) is not int or not 0 <= v[0] <= 255
                or not (v[1] is None or isinstance(v[1], str) and re.fullmatch(r'-?\d+(?:\.\d+)?', v[1]))):
            raise ValueError('Invalid calibrated fixed-surface identity')
    require_documented_identity(field, policy)
    if not all(isinstance(policy[k], str) and 0 < len(policy[k]) <= 128 for k in ('levelType', 'sourceUnit')):
        raise ValueError('Invalid calibrated level/unit')
    # No hidden unit conversion: a metric source must actually be metres.
    if field != 'WW' and policy['sourceUnit'] != 'm':
        raise ValueError('Metric source must be in metres; no implicit unit conversion')
    # WW's exact ecCodes descriptor is independently calibrated; dimensionless
    # or explicit code-table label only, never a physical measurement unit.
    if field == 'WW' and not (policy['sourceUnit'] in ('1', '-', '(-)', 'Numeric') or re.fullmatch(r'\(?[Cc]ode table [0-9.]+\)?', policy['sourceUnit'])):
        raise ValueError('Unqualified weather code unit descriptor')
    lo, hi = policy['min'], policy['max']
    excluded = policy['excludedFiniteValues']
    if (not finite_number(lo) or not finite_number(hi) or lo > hi
            or not isinstance(excluded, list) or len(excluded) > 16
            or any(not finite_number(v) or v == 0 for v in excluded)
            or len(set(excluded)) != len(excluded)):
        raise ValueError('Unqualified physical range or finite exclusion')
    if field == 'VIS' and lo < 0 or field == 'WW' and (lo < 0 or hi > 99):
        raise ValueError('Unqualified VIS/WW numeric range')
    # Zero in VIS/WW and at a physically valid ceiling/terrain is never a missing sentinel.
    if field != 'CEILING' and excluded:
        raise ValueError('Finite exclusions permitted only for independently calibrated CEILING semantics')


def normalize_plane(field, policy, values, bitmap_present, bitmap, point_count):
    """Full precision: apply Section 6 BEFORE physical/value checks.

    This is not the existing float32 RUC transport decoder. It retains ecCodes'
    decoded float64 values for the aviation reference. Existing canonical bitmap
    consistency checker is called by decode_original after normalization of the mask.
    """
    validate_field_policy(field, policy)
    row = np.asarray(values, dtype=np.float64)
    if row.shape != (point_count,) or type(bitmap_present) is not int or bitmap_present not in (0, 1):
        raise ValueError('Foreign native field shape/bitmap')
    row = row.copy()
    if bitmap_present:
        bits = np.asarray(bitmap)
        if bits.shape != row.shape or not np.all((bits == 0) | (bits == 1)):
            raise ValueError('Invalid native bitmap')
        if not np.isfinite(row[bits == 1]).all():
            raise ValueError('Unmasked nonfinite source value')
        row[bits == 0] = np.nan
    elif bitmap is not None or not np.isfinite(row).all():
        raise ValueError('Unexpected missing value without bitmap')
    # A finite CEILING code may be masked ONLY after an explicit independently
    # calibrated source contract. It never means verified-absent ceiling here.
    bitmap_row = row.copy()
    for v in policy['excludedFiniteValues']:
        row[row == v] = np.nan
    valid = row[np.isfinite(row)]
    if np.any(valid < policy['min']) or np.any(valid > policy['max']):
        raise ValueError('Source field outside calibrated physical range')
    if field == 'WW' and np.any(valid != np.floor(valid)):
        raise ValueError('Nonintegral weather code')
    return bitmap_row, row.astype('<f8', copy=False)


def surface_sig(s):
    return [s[0], None if s[1] is None else format(s[1], 'f')]


def decode_original(path, raw_sha, field, policy, expected_run, expected_valid, grid_identity,
                    coordinates, root, check_coordinates):
    """Actual ecCodes seam: reuse current stable helpers, no alternate decoder."""
    from eccodes import codes_grib_new_from_file, codes_get, codes_get_long, codes_get_array, codes_release
    from grib_metadata import inspect_grib_header, validate_time_window
    from pilot_dwd_domain_inventory import native_coordinates, assert_bitmap_decoding
    raw = pinned_read(path, raw_sha)
    message = single_grib2(raw, path.name.endswith('.bz2'))
    with tempfile.TemporaryFile() as stream:
        stream.write(message)
        stream.seek(0)
        gid = codes_grib_new_from_file(stream)
        if gid is None:
            raise ValueError('ecCodes did not decode GRIB')
        try:
            valid, sig = inspect_grib_header(gid, expected_run)
            # Current shared metadata helper intentionally rejects grid UUID drift.
            if (valid != expected_valid or sig[-2] != 'unstructured_grid' or tuple(sig[-3]) != tuple(grid_identity)
                    or list(sig[:3]) != policy['parameter'] or sig[3] != policy['levelType']
                    or surface_sig(sig[5]) != policy['firstSurface'] or surface_sig(sig[6]) != policy['secondSurface']
                    or str(codes_get(gid, 'units')) != policy['sourceUnit'] or str(codes_get(gid, 'stepType')) != 'instant'):
                raise ValueError('Original field/header/level/units/grid/time contract drift')
            validate_time_window(expected_run, valid, codes_get(gid, 'startStep'), codes_get(gid, 'endStep'),
                                 int(codes_get_long(gid, 'stepUnits')), 'instant')
            bitmap_present = int(codes_get_long(gid, 'bitmapPresent'))
            bits = codes_get_array(gid, 'bitmap') if bitmap_present == 1 else None
            bitmap_row, row = normalize_plane(field, policy, codes_get_array(gid, 'values'), bitmap_present, bits, grid_identity[-1])
            assert_bitmap_decoding(bitmap_row, bitmap_present, bits)
            coord_provenance = None
            if check_coordinates:
                _, _, coord_provenance = native_coordinates({'nativeCoordinates': coordinates}, root, gid)
            extra = codes_grib_new_from_file(stream)
            if extra is not None:
                codes_release(extra)
                raise ValueError('Unexpected additional original message')
            evidence = {'sourceSha256': raw_sha, 'decompressedSha256': digest(message), 'originalBytes': len(raw),
                        'decodedBytes': int(row.nbytes), 'bitmapPresent': bitmap_present,
                        'bitmapMissingPoints': int(np.isnan(bitmap_row).sum()), 'normalizedMissingPoints': int(np.isnan(row).sum()),
                        'realZeroPoints': int(np.count_nonzero(row == 0)), 'sourceUnit': policy['sourceUnit'],
                        'parameter': list(sig[:3]), 'firstSurface': surface_sig(sig[5]), 'secondSurface': surface_sig(sig[6]),
                        'levelType': sig[3], 'gridIdentity': list(sig[-3]), 'validUTC': valid.isoformat()}
            return row, evidence, coord_provenance
        finally:
            codes_release(gid)


def validate_inputs(request, contract):
    if (not exact_keys(request, ('schema', 'model', 'runMs', 'validMs', 'gridSha256', 'cellCount', 'nativeCoordinates', 'fields'))
            or request['schema'] != 'mid.aviation-surface-original-input.v1'
            or not exact_keys(contract, ('schema', 'model', 'gridSha256', 'gridIdentity', 'coordinateSourceSha256', 'fields', 'ceilingSemantics', 'calibrationEvidenceSha256'))
            or contract['schema'] != 'mid.aviation-surface-calibration.reference.v1'
            or request['model'] not in ('icon-d2', 'icon-d2-ruc') or contract['model'] != request['model']
            or request['cellCount'] != NATIVE_POINTS or not hash_ok(request['gridSha256'])
            or request['gridSha256'] != contract['gridSha256'] or contract['ceilingSemantics'] != 'numeric-base-only'
            or not hash_ok(contract['calibrationEvidenceSha256'])):
        raise ValueError('Missing independently pinned original-source calibration')
    run, valid = utc_ms(request['runMs']), utc_ms(request['validMs'])
    lead = (request['validMs'] - request['runMs']) // HOUR
    if not 0 <= lead <= 17 or request['model'] == 'icon-d2' and run.hour % 3:
        raise ValueError('Foreign run or hourly window')
    grid = contract['gridIdentity']
    if (not isinstance(grid, list) or len(grid) != 4 or not isinstance(grid[0], str)
            or not re.fullmatch(r'[0-9a-f]{32}', grid[0]) or any(type(v) is not int for v in grid[1:])
            or grid[-1] != NATIVE_POINTS):
        raise ValueError('Unqualified native grid identity')
    if not (exact_keys(request['fields'], FIELDS) and exact_keys(contract['fields'], FIELDS)
            and exact_keys(request['nativeCoordinates'], ('latitude', 'longitude'))
            and exact_keys(contract['coordinateSourceSha256'], ('latitude', 'longitude'))):
        raise ValueError('Incomplete explicit source inventory')
    for axis, entry in request['nativeCoordinates'].items():
        if not exact_keys(entry, ('path', 'sha256')) or not hash_ok(entry['sha256']) or entry['sha256'] != contract['coordinateSourceSha256'][axis]:
            raise ValueError('Coordinate byte pin differs from calibration')
    for field in FIELDS:
        validate_field_policy(field, contract['fields'][field])
        entry = request['fields'][field]
        if entry is None:
            continue
        if not exact_keys(entry, ('path', 'sha256', 'sourceUrl', 'sourceRunMs')) or not hash_ok(entry['sha256']):
            raise ValueError('Incomplete original field pin')
        source_run = utc_ms(entry['sourceRunMs'])
        if field == 'HSURF':
            if source_run > run:
                raise ValueError('Foreign static terrain origin')
        elif source_run != run:
            raise ValueError('Cross-run fill is forbidden')
        validate_source_url(entry['sourceUrl'], request['model'], field, run, source_run, 0 if field == 'HSURF' else lead)
    return run, valid


def export_hour(root, output, request, contract, contract_sha):
    """One read-only shadow export. No claims of original or production approval."""
    run, valid = validate_inputs(request, contract)
    if not hash_ok(contract_sha):
        raise ValueError('Missing calibration contract byte pin')
    if output.exists():
        raise ValueError('Refuse to replace an existing QA output')
    # All coordinate paths confined and pinned before entering ecCodes.
    for entry in request['nativeCoordinates'].values():
        pinned_read(safe_source_path(root, entry['path']), entry['sha256'])
    output.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix='.aviation-shadow-', dir=output.parent))
    try:
        fields = {}
        evidence = {}
        coordinates = None
        for field in FIELDS:
            entry = request['fields'][field]
            if entry is None:
                fields[field] = None
                continue
            source_run = utc_ms(entry['sourceRunMs'])
            expected_valid = source_run if field == 'HSURF' else valid
            row, ev, coords = decode_original(safe_source_path(root, entry['path']), entry['sha256'], field,
                contract['fields'][field], source_run, expected_valid, contract['gridIdentity'],
                request['nativeCoordinates'], root, coordinates is None)
            if coords is not None:
                coordinates = coords
            plane = row.tobytes(order='C')
            (stage / f'{field}.f64le').write_bytes(plane)
            fields[field] = {'field': field, 'unit': SEMANTIC_UNITS[field], 'sourceRunMs': entry['sourceRunMs'],
                             'validMs': entry['sourceRunMs'] if field == 'HSURF' else request['validMs'],
                             'sourceUrl': entry['sourceUrl'], 'sourceSha256': entry['sha256'], 'decodedSha256': digest(plane)}
            evidence[field] = ev
        if coordinates is None:
            # A fully missing hour stays an explicit null slot upstream.
            raise ValueError('No original field available for native-coordinate readback')
        manifest = {k: request[k] for k in ('model', 'runMs', 'validMs', 'gridSha256', 'cellCount')}
        manifest.update(schema='mid.aviation-surface-source.reference.v1', fields=fields,
                        ceilingSemantics='numeric-base-only', coordinateSourceSha256=contract['coordinateSourceSha256'],
                        qualificationContractSha256=contract_sha)
        raw = json.dumps(manifest, separators=(',', ':'), sort_keys=True, allow_nan=False).encode('utf-8')
        (stage / 'manifest.json').write_bytes(raw)
        receipt = {'schema': 'mid.aviation-surface-original-shadow-evidence.v1', 'manifestSha256': digest(raw),
                   'qualificationContractSha256': contract_sha, 'nativeCoordinateReadback': coordinates, 'fields': evidence,
                   'originalDataQualificationComplete': False, 'geometryQualified': False, 'releaseAuthorized': False,
                   'flightAuthorization': False}
        (stage / 'evidence.json').write_text(json.dumps(receipt, sort_keys=True, indent=2, allow_nan=False), encoding='utf-8')
        if output.exists():
            raise ValueError('QA output already exists')
        stage.rename(output)
        return receipt
    finally:
        if stage.exists():
            shutil.rmtree(stage)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--request', type=Path, required=True)
    parser.add_argument('--request-sha256', required=True)
    parser.add_argument('--contract', type=Path, required=True)
    parser.add_argument('--contract-sha256', required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    request = pinned_json(args.request, args.request_sha256)
    contract = pinned_json(args.contract, args.contract_sha256)
    receipt = export_hour(args.root, args.output, request, contract, args.contract_sha256)
    print(json.dumps(receipt, sort_keys=True, allow_nan=False))


if __name__ == '__main__':
    main()
