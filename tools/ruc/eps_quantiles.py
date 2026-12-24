"""Exact linear ensemble quantiles without NumPy's slow per-point NaN path.

np.nanquantile filters missing members separately for every point and time.
One sort along the member axis gives the same IEEE values: the index rule and
the order of operations follow NumPy 2.x method='linear', including its
right-hand interpolation from 0.5 upwards. Nonfinite members count as missing,
zero stays a value, and a point without any member stays NaN.
"""
import numpy as np

QUARTILES = (0.25, 0.5, 0.75)
CHUNK_POINTS = 4096


def eps_linear_quantiles(values, quantiles=QUARTILES):
    """[..., member, point] -> [quantile, ..., point] in bounded point blocks."""
    source = np.asarray(values, dtype=np.float64)
    if source.ndim < 2 or 0 in source.shape:
        raise ValueError('expected a nonempty [..., member, point] ensemble')
    if not quantiles or not all(0 <= q <= 1 for q in quantiles):
        raise ValueError('quantiles must lie within [0, 1]')
    result = np.empty((len(quantiles), *source.shape[:-2], source.shape[-1]))
    for start in range(0, source.shape[-1], CHUNK_POINTS):
        block = source[..., start:start + CHUNK_POINTS]
        valid = np.isfinite(block)
        # NaN sorts last, so the first `count` rows are the valid members.
        ordered = np.sort(np.where(valid, block, np.nan), axis=-2)
        last = np.maximum(valid.sum(axis=-2) - 1, 0)
        for index, quantile in enumerate(quantiles):
            virtual = last * quantile
            left = np.floor(virtual).astype(np.intp)
            right = np.minimum(left + 1, last)
            low = np.take_along_axis(ordered, left[..., None, :], axis=-2)[..., 0, :]
            high = np.take_along_axis(ordered, right[..., None, :], axis=-2)[..., 0, :]
            weight = virtual - left
            step = high - low
            result[index, ..., start:start + CHUNK_POINTS] = np.where(
                weight >= 0.5, high - step * (1 - weight), low + step * weight)
    return result
