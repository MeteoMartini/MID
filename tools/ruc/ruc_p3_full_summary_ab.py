"""Read-only P3 full-summary A/B; no producer or publication authority."""
from __future__ import annotations

import hashlib
import time
import warnings

import numpy as np

from ruc_p3_eps_quantile_candidate import candidate_eps_linear_quantiles
from ruc_pack import EPS_SUMMARY_FIELDS, pack_cell_major

FIELDS = tuple(spec.name for spec in EPS_SUMMARY_FIELDS)
POINTS = 542040
CHUNK = 4096


def candidate_full_summary(interval):
    """All six canonical EPS fields; only the quantile algorithm differs."""
    q25, q50, q75 = candidate_eps_linear_quantiles(interval)
    valid = np.isfinite(interval)
    count = np.sum(valid, axis=1)
    safe = np.where(valid, interval, np.nan)
    with np.errstate(invalid='ignore'):
        mean = np.nanmean(safe, axis=1)
    wet = np.where(count > 0, 100*np.sum(valid & (interval > .2), axis=1)/np.maximum(count, 1), np.nan)
    significant = np.where(count > 0, 100*np.sum(valid & (interval > 5.0), axis=1)/np.maximum(count, 1), np.nan)
    return {
        'precipitation_probability': wet, 'precipitation_probability_significant': significant,
        'precipitation_mean': mean, 'precipitation_q25': q25,
        'precipitation_q50': q50, 'precipitation_q75': q75,
    }


def compare_full_summary_cube(cube, reference_summary, *, full_native=True, chunk_points=CHUNK):
    """Same input, identical complete work, bounded chunks; not wall-clock/SLO.

    Caller must independently authenticate original GRIB and reference source.
    A synthetic invocation is not original-data evidence. Both variants run
    once per chunk, in alternating order; repeated-run benchmarks stay separate.
    Timing excludes diagnostic scans, comparison, and packing on both sides.
    """
    if (not isinstance(cube, np.ndarray) or cube.dtype != np.float64 or cube.ndim != 3
            or cube.shape[:2] != (28, 20) or not 0 < cube.shape[2] <= POINTS
            or type(full_native) is not bool or (full_native and cube.shape[2] != POINTS)
            or type(chunk_points) is not int or not 0 < chunk_points <= CHUNK
            or not callable(reference_summary)):
        raise ValueError('invalid native EPS cube, reference or chunk bound')
    digest = hashlib.sha256()
    seconds = {'reference': 0.0, 'candidate': 0.0}
    missing = zeros = chunks = 0
    for start in range(0, cube.shape[2], chunk_points):
        block = cube[:, :, start:start+chunk_points].view()
        block.setflags(write=False)
        finite = np.isfinite(block)
        missing += block.size - int(np.count_nonzero(finite))
        zeros += int(np.count_nonzero(finite & (block == 0.0)))
        del finite
        algorithms = [('reference', reference_summary), ('candidate', candidate_full_summary)]
        if chunks % 2:
            algorithms.reverse()
        summaries = {}
        for name, algorithm in algorithms:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore', RuntimeWarning)
                t0 = time.perf_counter()
                summaries[name] = algorithm(block)
                seconds[name] += time.perf_counter() - t0
        old, new = summaries['reference'], summaries['candidate']
        for summary in (old, new):
            if set(summary) != set(FIELDS):
                raise ValueError('incomplete EPS summary fields')
            for field in FIELDS:
                value = summary[field]
                if (not isinstance(value, np.ndarray) or value.dtype != np.float64
                        or value.shape != (28, block.shape[2]) or np.isinf(value).any()):
                    raise ValueError(f'invalid EPS summary field: {field}')
        for field in FIELDS:
            if not np.array_equal(old[field], new[field], equal_nan=True):
                raise ValueError(f'EPS summary differs: {field} at {start}')
        packed = pack_cell_major(old, EPS_SUMMARY_FIELDS)
        if packed != pack_cell_major(new, EPS_SUMMARY_FIELDS):
            raise ValueError(f'EPS wire bytes differ at {start}')
        digest.update(packed)
        chunks += 1
    return {
        'schema': 'mid.ruc.p3-full-summary-shadow.v1',
        'timingBasis': 'complete-six-field-summary-chunk-sums-not-wall-clock',
        'referenceSeconds': seconds['reference'], 'candidateSeconds': seconds['candidate'],
        'chunks': chunks, 'points': cube.shape[2], 'missingCells': missing, 'finiteZeroCells': zeros,
        'exactAllSixFields': True, 'exactPackedSha256': digest.hexdigest(),
        'originalDwdInputAuthenticated': False, 'productionSpeedupAuthorized': False,
        'publicationAuthorized': False,
    }
