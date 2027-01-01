"""Offline HungaroMet AROME extraction. Pass five original .nc.zip paths (SciPy).
No internal clock in HMS v1.0: retain filename provenance, never qualify a run.
"""
from datetime import datetime, timedelta, timezone
from hashlib import sha256
from io import BytesIO
import json
from math import hypot, isclose, isfinite
from pathlib import Path
import re
import sys
from zipfile import ZipFile

from scipy.io import netcdf_file

UNITS = {"T2": b"K", "DT": b"K", "U10": b"m/s", "V10": b"m/s", "Wgust": b"m/s"}
GRID = dict(Lo1=14.3, La1=49.5, Nx=401, Ny=185, Dx=.025, Dy=.025)
POINTS = {"Wien": (48.2082, 16.3738), "Graz": (47.0707, 15.4395), "Bratislava": (48.1486, 17.1077)}


def sample(dataset, key, lat, lon):
    if (dataset.title != b"AROME OUTPUT" or dataset.version != b"1.0"
            or any(not isclose(float(getattr(dataset, k)), v, abs_tol=1e-6) for k, v in GRID.items())
            or set(dataset.variables) != {key}):
        raise ValueError("Unexpected grid or product")
    field = dataset.variables[key]
    if (field.units != UNITS[key] or field.shape != (1, 185, 401)
            or field.dimensions != ("record", "maxLatPoints", "maxLonPoints")):
        raise ValueError("Unexpected units or dimensions")
    if not (44.9 <= lat <= 49.5 and 14.3 <= lon <= 24.3):
        raise ValueError("Outside grid")
    y, x = round((49.5-lat)*40), round((lon-14.3)*40)
    v = float(field.data[0, y, x])
    if not isfinite(v) or v == field._FillValue or v == getattr(field, "missing_value", None):
        return None
    if key == "Wgust" and v < 0:
        return None
    return v - 273.15 if UNITS[key] == b"K" else v


def extract(paths, points=POINTS):
    files, rows, clocks = {}, {name: {} for name in points}, set()
    for path in sorted(paths):
        match = re.fullmatch(r"AROME-(T2|DT|U10|V10|Wgust)-(\d{8}_\d{2})00\+(\d{3})00\.nc\.zip", path.name)
        if not match or match[1] in files or path.stat().st_size > 1000000:
            raise ValueError("Invalid or duplicate file")
        key, stamp, hours = match.groups()
        run = datetime.strptime(stamp, "%Y%m%d_%H").replace(tzinfo=timezone.utc)
        lead = int(hours)
        clocks.add((run, lead))
        if lead > 48 or len(clocks) != 1:
            raise ValueError("Incompatible forecast times")
        raw = path.read_bytes()
        files[key] = dict(url=f"https://odp.met.hu/weather/nwp/AROME/nc/{run:%H}/{path.name}",
                          sha256=sha256(raw).hexdigest())
        with ZipFile(BytesIO(raw)) as z:
            if z.namelist() != [path.stem] or z.infolist()[0].file_size > 1000000:
                raise ValueError("Unexpected ZIP member")
            with netcdf_file(BytesIO(z.read(path.stem)), mmap=False) as dataset:
                for name, point in points.items():
                    rows[name][key] = sample(dataset, key, *point)
    if files.keys() != UNITS.keys():
        raise ValueError("Incomplete bundle")
    samples = []
    for name, (lat, lon) in points.items():
        r = rows[name]
        speed = None if None in (r["U10"], r["V10"]) else hypot(r["U10"], r["V10"])
        samples.append(dict(name=name, latitude=lat, longitude=lon, gridLatitude=round(lat*40)/40,
                            gridLongitude=round(lon*40)/40, gridElevation=None, temperatureC=r["T2"],
                            dewPointC=r["DT"], windMs=speed, gustMs=r["Wgust"]))
    return dict(model="hungaromet_arome", operationallyQualified=False, timeSource="filename",
                run=run.isoformat(), validAt=(run+timedelta(hours=lead)).isoformat(),
                files=files, samples=samples)


if __name__ == "__main__":
    print(json.dumps(extract(map(Path, sys.argv[1:])), indent=2, allow_nan=False))
