"""DWD-documented field identity floor for aviation surface shadow QA.

DWD Database Reference for the Global and Regional ICON and ICON-EPS
Forecasting System, v2.5.3 (2026), tables 5.1 and 5.6. Fixed-surface
codes only; exact scaled levels and ecCodes aliases remain calibrated
by the original-data probe. No availability, sentinel or flight approval.
"""

# (discipline, category, number), first surface, second surface.
# GRIB2 missing second fixed surface is code 255.
DOCUMENTED_IDENTITIES = {
    'VIS': ((0, 19, 0), 1, 255),
    'CEILING': ((0, 6, 13), 2, 101),
    'WW': ((0, 19, 25), 1, 255),
    'HSURF': ((0, 3, 6), 1, 101),
}


def require_documented_identity(field, policy):
    """Reject contradictory calibration before reading any original bytes.

    Call after structural validation of the three policy components.
    This guard is independent of the externally pinned calibration.
    """
    expected = DOCUMENTED_IDENTITIES.get(field)
    actual = (tuple(policy['parameter']), policy['firstSurface'][0],
              policy['secondSurface'][0])
    if expected is None or actual != expected:
        raise ValueError(f'{field}: DWD-documented GRIB parameter/fixed-surface identity differs')
