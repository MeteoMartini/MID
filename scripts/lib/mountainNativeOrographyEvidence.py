"""Reproduce the offline C-LAEF terrain/station excerpt; no network or app dependency.

Run with Python 3 + GDAL 3.x bindings (original extraction: GDAL 3.10.3):
    python3 scripts/lib/mountainNativeOrographyEvidence.py ORO.nc station-meta.json
The exact provider file and metadata snapshot are pinned, not silently updated.
"""
import hashlib
import json
import math
import sys
from pathlib import Path

from osgeo import gdal

ORO_SHA = "ea8111c4219fc078d04405443910a26cea913f7e7d9d4493d01afe2ca0593878"
STATION_SHA = "7f3ccb9bec6fa9e906f8d937d9b2ecc06fdc6539c84f750ed9ccea237af0f8f4"
ORO_URL = "https://public.hub.geosphere.at/public/resources/misc/nwp_oro-v2-1km.nc"
ORO_VERSION = "AAAAAAAAAAPZ4i0gJLymZwDSAAACKMJtAAAAAAAAAAEA0gAAAfl1DQAQAAAAAAABAAAAAAAAABgAZnJlc291cmNlcy9taXNjL253cF9vcm8tdjItMWttLm5j"
STATION_URL = "https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h/metadata"
STATION_IDS = [39, 66, 213, 17901, 14812, 17320]
TARGETS = [
    ("soelden-valley", 46.97, 11.0, 1360),
    ("soelden-middle", 46.945, 10.96, 2100),
    ("soelden-summit", 46.92, 10.92, 2900),
]


def read_pinned(path, digest):
    raw = Path(path).read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Unqualified source digest: {path}")
    return raw


def extract(oro_path, station_path):
    oro_bytes = read_pinned(oro_path, ORO_SHA)
    metadata = json.loads(read_pinned(station_path, STATION_SHA))
    stations = []
    for sid in STATION_IDS:
        matches = [s for s in metadata["stations"] if s["id"] == sid]
        if len(matches) != 1:
            raise ValueError(f"Invalid station identity {sid}")
        s = matches[0]
        if not s["is_active"] or not s["valid_from"] <= "2026-12-27T00:00:00+00:00" <= s["valid_to"]:
            raise ValueError(f"Invalid station period {sid}")
        stations.append({k: s[k] for k in ("id", "name", "lat", "lon", "altitude", "valid_from", "valid_to")})
    axes = TARGETS + [(f"station-{s['id']}", s["lat"], s["lon"], s["altitude"]) for s in stations]
    gdal.UseExceptions()
    ds = gdal.OpenEx(str(oro_path), gdal.OF_MULTIDIM_RASTER)
    root = ds.GetRootGroup()
    lat = root.OpenMDArray("latitude").ReadAsArray().tolist()
    lon = root.OpenMDArray("longitude").ReadAsArray().tolist()
    oro = root.OpenMDArray("orog")
    if len(lat) != 945 or len(lon) != 1300 or oro.GetUnit() != "m" or root.GetAttribute("crs").Read() != "EPSG:4326":
        raise ValueError("Unexpected provider raster shape/metadata")
    if any(not math.isclose(x, 43.002 + i * .009, abs_tol=1e-8) for i, x in enumerate(lat)):
        raise ValueError("Unexpected latitude axis")
    if any(not math.isclose(x, 5.0317 + i * .0135, abs_tol=1e-8) for i, x in enumerate(lon)):
        raise ValueError("Unexpected longitude axis")
    # Independent reading path through GDAL raster access, with north-to-south row order.
    raster = gdal.Open(str(oro_path))
    if (raster.RasterXSize, raster.RasterYSize) != (1300, 945):
        raise ValueError("Unexpected raster orientation/size")
    cells = []
    for label, y, x, height in axes:
        i = min(range(len(lat)), key=lambda k: abs(lat[k] - y))
        j = min(range(len(lon)), key=lambda k: abs(lon[k] - x))
        z = float(oro.ReadAsArray(array_start_idx=[i, j], count=[1, 1])[0, 0])
        z_raster = float(raster.GetRasterBand(1).ReadAsArray(j, len(lat)-1-i, 1, 1)[0, 0])
        if not math.isfinite(z) or z != z_raster:
            raise ValueError(f"Terrain decoding disagreement: {label}")
        cells.append({"id": label, "requestedPoint": {"latitude": y, "longitude": x, "elevation": height},
                      "grid": {"latitude": lat[i], "longitude": lon[j]},
                      "rowIndex": i, "columnIndex": j, "gridElevationM": z})
    return {"kind": "native-claef-orography-excerpt-v1",
            "source": {"url": ORO_URL, "sha256": ORO_SHA, "sizeBytes": len(oro_bytes),
                       "versionId": ORO_VERSION, "lastModified": "Thu, 09 Jul 2026 07:50:06 GMT",
                       "etag": "dcb173ff5494fa68293207d6e2901b24"},
            "grid": {"crs": "EPSG:4326", "latitudeCount": len(lat), "longitudeCount": len(lon),
                     "south": lat[0], "north": lat[-1], "west": lon[0], "east": lon[-1],
                     "latitudeStep": .009, "longitudeStep": .0135, "heightVariable": "orog",
                     "heightUnits": "m", "verticalDatum": None},
            "stationSource": {"url": STATION_URL, "sha256": STATION_SHA,
                              "qc10": "automatisch geprüft", "qc0": "ungeprüfte Daten"},
            "stations": stations, "cells": cells}


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    print(json.dumps(extract(*sys.argv[1:]), ensure_ascii=False, sort_keys=True, indent=2))
