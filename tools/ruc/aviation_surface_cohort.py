"""Read-only multi-cycle replay of the existing aviation original GRIB probe.

The independently pinned plan describes observed listings, not availability or
calibration approval. No network, producer, publication, or flight authorization.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import tempfile
import shutil

HOUR = 3_600_000
DYNAMIC = ('VIS', 'CEILING', 'WW')
FIELDS = (*DYNAMIC, 'HSURF')
FALSE_FLAGS = ('originalDataQualificationComplete', 'geometryQualified',
               'releaseAuthorized', 'flightAuthorization')


def keys(value, expected):
    return isinstance(value, dict) and set(value) == set(expected)


def hash_ok(value):
    return isinstance(value, str) and len(value) == 64 and all(c in '0123456789abcdef' for c in value)


def validate_plan(plan):
    if (not keys(plan, ('schema', 'model', 'runs'))
            or plan['schema'] != 'mid.aviation-surface-cohort.reference.v1'
            or plan['model'] not in ('icon-d2', 'icon-d2-ruc')
            or not isinstance(plan['runs'], list) or len(plan['runs']) != 3):
        raise ValueError('Expected exactly three original model cycles')
    cadence = (3 if plan['model'] == 'icon-d2' else 1) * HOUR
    previous = None
    pins = set()
    for run in plan['runs']:
        if (not keys(run, ('runMs', 'listed', 'hours')) or type(run['runMs']) is not int
                or run['runMs'] < 0 or run['runMs'] % cadence
                or previous is not None and run['runMs'] != previous + cadence):
            raise ValueError('Model cycles must be consecutive and ordered')
        previous = run['runMs']
        if not keys(run['listed'], DYNAMIC):
            raise ValueError('Explicit per-field listing inventory required')
        for leads in run['listed'].values():
            if leads is not None and (not isinstance(leads, list) or any(type(h) is not int or not 0 <= h <= 18 for h in leads)
                                      or leads != sorted(set(leads))):
                raise ValueError('Invalid observed hourly listing (null means unverified)')
        if not isinstance(run['hours'], list) or len(run['hours']) != 18:
            raise ValueError('Expected explicit pinned requests for +0 through +17; +18 is exclusive')
        for pin in run['hours']:
            if (not keys(pin, ('path', 'sha256')) or not isinstance(pin['path'], str)
                    or not pin['path'] or not hash_ok(pin['sha256']) or pin['sha256'] in pins):
                raise ValueError('Missing or repeated hour request pin')
            pins.add(pin['sha256'])


def replay_cohort(root, plan, plan_sha, contract, contract_sha, probe):
    """Use the canonical per-hour decoder and independently read back its output.

    `probe` is the existing aviation_surface_original_probe module, supplied by
    main; injection only allows deterministic seam tests. One hour is staged at
    a time, and only compact evidence survives. No partial success on failure.
    """
    validate_plan(plan)
    if not hash_ok(plan_sha) or not hash_ok(contract_sha) or contract.get('model') != plan['model']:
        raise ValueError('Missing cohort/calibration pin or model mismatch')
    results = []
    with tempfile.TemporaryDirectory(prefix='mid-aviation-cohort-') as tmp:
        for run in plan['runs']:
            seen_terrain = None
            terrain_decoded = None
            hours = []
            for h, pin in enumerate(run['hours']):
                req = probe.pinned_json(probe.safe_source_path(root, pin['path']), pin['sha256'])
                probe.validate_inputs(req, contract)
                if req['model'] != plan['model'] or req['runMs'] != run['runMs'] or req['validMs'] != run['runMs'] + h * HOUR:
                    raise ValueError('Pinned request belongs to a foreign model/run/hour')
                for field in DYNAMIC:
                    listed = run['listed'][field]
                    if listed is not None and (h in listed) != (req['fields'][field] is not None):
                        raise ValueError('Original request disagrees with observed listing')
                terrain = req['fields']['HSURF']
                if terrain is not None:
                    ident = (terrain['sourceRunMs'], terrain['sha256'], terrain['sourceUrl'])
                    if seen_terrain is not None and ident != seen_terrain:
                        raise ValueError('Mixed terrain source within a model run')
                    seen_terrain = ident
                if not any(v is not None for v in req['fields'].values()):
                    hours.append({'hour': h, 'requestSha256': pin['sha256'], 'manifestSha256': None, 'fields': {f: None for f in FIELDS}})
                    continue
                output = Path(tmp) / 'hour'
                try:
                    receipt = probe.export_hour(root, output, req, contract, contract_sha)
                    if (not isinstance(receipt, dict) or any(receipt.get(k) is not False for k in FALSE_FLAGS)
                            or receipt.get('schema') != 'mid.aviation-surface-original-shadow-evidence.v1'
                            or receipt.get('qualificationContractSha256') != contract_sha):
                        raise ValueError('Foreign or elevated original shadow receipt')
                    manifest = probe.pinned_json(output / 'manifest.json', receipt.get('manifestSha256'))
                    if (manifest.get('model') != req['model'] or manifest.get('runMs') != req['runMs']
                            or manifest.get('validMs') != req['validMs'] or manifest.get('gridSha256') != req['gridSha256']
                            or manifest.get('cellCount') != req['cellCount'] or manifest.get('qualificationContractSha256') != contract_sha
                            or manifest.get('schema') != 'mid.aviation-surface-source.reference.v1'
                            or manifest.get('coordinateSourceSha256') != contract['coordinateSourceSha256']
                            or not keys(manifest.get('fields'), FIELDS)
                            or not keys(receipt.get('fields'), [f for f in FIELDS if req['fields'][f] is not None])):
                        raise ValueError('Foreign decoded manifest/receipt')
                    coords = receipt.get('nativeCoordinateReadback')
                    if not keys(coords, ('latitude', 'longitude')) or any(
                            not isinstance(coords[axis], dict) or coords[axis].get('sha256') != contract['coordinateSourceSha256'][axis]
                            or coords[axis].get('gridIdentity') != [str(v) for v in contract['gridIdentity']]
                            for axis in ('latitude', 'longitude')):
                        raise ValueError('Missing or foreign native coordinate readback')
                    fields = {}
                    for field in FIELDS:
                        source = req['fields'][field]
                        desc, ev = manifest['fields'][field], receipt['fields'].get(field)
                        if source is None:
                            if desc is not None or ev is not None or (output / (field + '.f64le')).exists():
                                raise ValueError('Invented decoded field')
                            fields[field] = None
                            continue
                        if (not isinstance(desc, dict) or not isinstance(ev, dict) or desc.get('field') != field
                                or desc.get('sourceSha256') != source['sha256'] or ev.get('sourceSha256') != source['sha256']
                                or desc.get('sourceRunMs') != source['sourceRunMs'] or desc.get('sourceUrl') != source['sourceUrl']
                                or desc.get('validMs') != (source['sourceRunMs'] if field == 'HSURF' else req['validMs'])):
                            raise ValueError('Decoded descriptor does not bind original request')
                        expected_bytes = req['cellCount'] * 8
                        raw = probe.pinned_read(output / (field + '.f64le'), desc.get('decodedSha256'), expected_bytes)
                        if len(raw) != expected_bytes or ev.get('decodedBytes') != expected_bytes:
                            raise ValueError('Decoded plane size mismatch')
                        if field == 'HSURF':
                            if terrain_decoded is not None and terrain_decoded != desc['decodedSha256']:
                                raise ValueError('Terrain decode drift inside model run')
                            terrain_decoded = desc['decodedSha256']
                        fields[field] = {'sourceSha256': source['sha256'], 'decodedSha256': desc['decodedSha256'],
                                         'sourceRunMs': source['sourceRunMs'], 'evidence': ev}
                    hours.append({'hour': h, 'requestSha256': pin['sha256'], 'manifestSha256': receipt['manifestSha256'], 'fields': fields, 'nativeCoordinateReadback': coords})
                finally:
                    # No accumulation of decoded full-grid planes across hours.
                    if output.exists():
                        shutil.rmtree(output)
            # Current-cycle terrain is a conservative prerequisite; older static
            # terrain is not rejected as data but cannot establish equivalence.
            terrain_current = all(row['fields']['HSURF'] is not None and row['fields']['HSURF']['sourceRunMs'] == run['runMs']
                                  for row in hours if any(row['fields'][f] is not None for f in DYNAMIC))
            terrain_current = terrain_current and any(any(row['fields'][f] is not None for f in DYNAMIC) for row in hours)
            counts = {f: sum(row['fields'][f] is not None for row in hours) for f in FIELDS}
            results.append({'runMs': run['runMs'], 'listed': run['listed'], 'decodedHours': counts,
                            'full18HourPlaneInventory': all(counts[f] == 18 for f in FIELDS),
                            'observedListingComplete': all(run['listed'][f] is not None for f in DYNAMIC),
                            'boundary18Listed': {f: None if run['listed'][f] is None else 18 in run['listed'][f] for f in DYNAMIC},
                            'currentCycleTerrainForDynamicHours': terrain_current, 'hours': hours})
    return {'schema': 'mid.aviation-surface-cohort-shadow-evidence.v1', 'planSha256': plan_sha,
            'qualificationContractSha256': contract_sha, 'model': plan['model'], 'runs': results,
            **{flag: False for flag in FALSE_FLAGS}}


def main():
    import aviation_surface_original_probe as probe
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('root', 'plan', 'contract'):
        parser.add_argument('--' + name, type=Path, required=True)
    for name in ('plan-sha256', 'contract-sha256'):
        parser.add_argument('--' + name, required=True)
    args = parser.parse_args()
    plan = probe.pinned_json(args.plan, args.plan_sha256)
    contract = probe.pinned_json(args.contract, args.contract_sha256)
    report = replay_cohort(args.root, plan, args.plan_sha256, contract, args.contract_sha256, probe)
    print(json.dumps(report, sort_keys=True, allow_nan=False))


if __name__ == '__main__':
    main()
