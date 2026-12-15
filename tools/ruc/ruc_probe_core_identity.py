"""Bounded diagnostic identity for the *actual* packed RUC probe bytes.

No meteorological transformation or repacking. Hash the existing little-endian
point/time/field stream and canonical per-field/per-valid-time byte subsequences.
This proof is observational; it does not authorize Source-gate consolidation.
"""
from __future__ import annotations

import hashlib
import importlib.metadata
import os
import platform
from pathlib import Path
from typing import Sequence

import numpy as np


def probe_runtime_identity() -> dict:
    versions = {}
    for package in ("numpy", "scipy", "eccodes", "eccodeslib", "eckitlib"):
        try:
            versions[package] = importlib.metadata.version(package)
        except importlib.metadata.PackageNotFoundError:
            versions[package] = None
    # Fixed allowlist only: never copy environment variables or host identifiers.
    cpu_features = []
    try:
        for line in Path("/proc/cpuinfo").read_text(encoding="utf-8").splitlines():
            if line.split(":", 1)[0].strip() in {"flags", "Features"}:
                flags = set(line.partition(":")[2].split())
                cpu_features = sorted(flags & {
                    "sse2", "sse4_1", "sse4_2", "avx", "avx2", "avx512f",
                    "avx512dq", "avx512bw", "avx512vl", "fma", "neon", "asimd",
                    "sve", "sve2",
                })
                break
    except (OSError, UnicodeError):
        pass
    return {
        "machine": platform.machine(),
        "python": platform.python_version(),
        "packageVersions": versions,
        "cpuFeatures": cpu_features,
        "runnerImage": {key: os.environ.get(key) for key in ("ImageOS", "ImageVersion")},
    }


def packed_core_identity(
    path: Path, *, point_count: int, valid_times: Sequence[str],
    field_names: Sequence[str], expected_sha256: str, block_points: int = 8192,
) -> dict:
    """Hash the original bytes, using bounded immutable point blocks."""
    names, times = tuple(field_names), tuple(valid_times)
    if (type(point_count) is not int or point_count <= 0
            or type(block_points) is not int or not 1 <= block_points <= 65536
            or not names or not times or len(names) > 64 or len(times) > 64
            or any(not isinstance(s, str) or not s for s in (*names, *times))
            or len(set(names)) != len(names) or len(set(times)) != len(times)):
        raise ValueError("invalid packed core diagnostic shape/identity")
    if (not isinstance(expected_sha256, str) or len(expected_sha256) != 64
            or any(c not in "0123456789abcdef" for c in expected_sha256)):
        raise ValueError("invalid existing packed core SHA256")
    bytes_per_point = len(names) * len(times) * 2
    expected_bytes = point_count * bytes_per_point
    if path.stat().st_size != expected_bytes:
        raise ValueError("packed core byte length mismatch")
    overall = hashlib.sha256()
    per_field = [hashlib.sha256() for _ in names]
    per_time = [[hashlib.sha256() for _ in times] for _ in names]
    missing = np.zeros((len(names), len(times)), dtype=np.int64)
    zero = np.zeros_like(missing)
    remaining = point_count
    with path.open("rb") as f:
        while remaining:
            points = min(remaining, block_points)
            data = f.read(points * bytes_per_point)
            if len(data) != points * bytes_per_point:
                raise ValueError("truncated original packed core")
            overall.update(data)
            cube = np.frombuffer(data, dtype="<i2").reshape(points, len(times), len(names))
            for fi, field_hash in enumerate(per_field):
                values = cube[:, :, fi]
                field_hash.update(values.tobytes(order="C"))
                missing[fi] += np.count_nonzero(values == -32768, axis=0)
                zero[fi] += np.count_nonzero(values == 0, axis=0)
                for ti, digest in enumerate(per_time[fi]):
                    digest.update(values[:, ti].tobytes(order="C"))
            remaining -= points
        if f.read(1):
            raise ValueError("unexpected trailing original packed core bytes")
    actual_sha256 = overall.hexdigest()
    if actual_sha256 != expected_sha256:
        raise ValueError("original packed core digest changed during diagnostic")
    return {
        "schema": "mid.ruc.probe-core-identity.v1",
        "layout": "point-time-field",
        "dtype": "int16-le",
        "pointCount": point_count,
        "bytes": expected_bytes,
        "sha256": actual_sha256,
        "fields": [{
            "field": name,
            "sha256": per_field[fi].hexdigest(),
            "validTimes": [{
                "validTime": valid_time,
                "sha256": per_time[fi][ti].hexdigest(),
                "packedMissingCount": int(missing[fi, ti]),
                "packedZeroCodeCount": int(zero[fi, ti]),
            } for ti, valid_time in enumerate(times)],
        } for fi, name in enumerate(names)],
        "runtime": probe_runtime_identity(),
    }
