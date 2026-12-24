#!/usr/bin/env python3
"""Production EPS quantiles must equal the former np.nanquantile bit for bit."""
import ast
from pathlib import Path
import sys
import unittest
import warnings

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import eps_quantiles
from eps_quantiles import QUARTILES, eps_linear_quantiles
from ruc_pack import EPS_SUMMARY_FIELDS, pack_cell_major


def reference(values, quantiles=QUARTILES):
    source = np.asarray(values, dtype=np.float64)
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', RuntimeWarning)  # all-missing points
        return np.nanquantile(np.where(np.isfinite(source), source, np.nan), quantiles, axis=-2, method='linear')


def production(name):
    """Run the shipped function without importing ecCodes."""
    source = Path(__file__).with_name('build_ruc_bundle.py')
    node, = [n for n in ast.parse(source.read_text(encoding='utf-8')).body
             if isinstance(n, ast.FunctionDef) and n.name == name]
    from datetime import datetime, timezone
    scope = {'np': np, 'eps_linear_quantiles': eps_linear_quantiles, 'datetime': datetime, 'timezone': timezone}
    exec(compile(ast.Module(body=[node], type_ignores=[]), str(source), 'exec'), scope)
    return scope[name]


class EpsQuantiles(unittest.TestCase):
    def same(self, values, quantiles=QUARTILES):
        before = np.array(values, copy=True)
        result = eps_linear_quantiles(values, quantiles)
        np.testing.assert_array_equal(result, reference(values, quantiles), strict=True)
        np.testing.assert_array_equal(values, before)
        return result

    def test_sparse_chunk_and_block_boundary(self):
        rng = np.random.default_rng(4096)
        cube = rng.gamma(1.9, 3.2, (28, 20, 4099))
        cube[rng.random(cube.shape) < .16] = np.nan
        cube[:, :, :9] = np.nan
        self.same(cube)

    def test_every_member_count_and_order(self):
        rng = np.random.default_rng(171)
        cube = rng.uniform(0, 150, (28, 20, 63))
        for point in range(63):
            cube[:, point % 21:, point] = np.nan
        for order in (np.arange(20), np.arange(20)[::-1], rng.permutation(20)):
            self.same(cube[:, order])

    def test_missing_zero_nonfinite_and_extremes(self):
        cube = np.zeros((3, 20, 6))
        cube[:, :, 0] = np.nan
        cube[:, 0, 2], cube[:, 5, 3] = 1e10, -5e10
        cube[0, 1, 4], cube[1, 1, 4], cube[2, :, 4] = np.inf, -np.inf, np.inf
        cube[:, 1:, 5] = np.nan
        result = self.same(cube)
        self.assertTrue(np.isnan(result[:, :, 0]).all())
        self.assertTrue((result[:, :, 1] == 0).all())
        self.assertTrue(np.isnan(result[:, 2, 4]).all())

    def test_half_steps_of_the_wire_quantization(self):
        steps = np.arange(.005, .2, .01)
        self.same(np.broadcast_to(steps[None, :, None], (28, 20, 8)).copy())

    def test_period_shape_and_other_quantiles(self):
        members = np.random.default_rng(5).gamma(.6, 9, (20, 9000))
        members[3:, ::7] = np.nan
        self.same(members, (.75,))
        self.same(members, (0, .1, .9, 1))

    def test_invalid_input_is_rejected(self):
        for values, quantiles in ((np.ones(4), QUARTILES), (np.ones((0, 4)), QUARTILES),
                                  (np.ones((2, 2)), ()), (np.ones((2, 2)), (1.1,))):
            with self.subTest(shape=values.shape, quantiles=quantiles), self.assertRaises(ValueError):
                eps_linear_quantiles(values, quantiles)

    def test_shipped_summary_and_packed_bytes(self):
        rng = np.random.default_rng(8057)
        cube = rng.gamma(.5, 4, (28, 20, 97))
        cube[rng.random(cube.shape) < .5] = 0
        for point in range(21):
            cube[:, point:, point] = np.nan
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', RuntimeWarning)
            summary = production('eps_summary')(cube)
        expected = {**summary, **dict(zip(('precipitation_q25', 'precipitation_q50', 'precipitation_q75'), reference(cube)))}
        self.assertEqual(pack_cell_major(summary, EPS_SUMMARY_FIELDS), pack_cell_major(expected, EPS_SUMMARY_FIELDS))

    def test_shipped_extreme_periods(self):
        from datetime import datetime, timedelta, timezone
        base = datetime(2026, 12, 23, 21, tzinfo=timezone.utc)
        cube = np.random.default_rng(9).gamma(.5, 6, (15, 20, 50))
        cube[4, 2, 1], cube[:, :, 2] = np.nan, np.nan
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', RuntimeWarning)
            rows = production('rapid_extreme_eps_period_summary')(cube, [base + timedelta(hours=h) for h in range(15)], base.isoformat())
            for name, first, last in (('0-6', 1, 6), ('6-12', 7, 12), ('12-14', 13, 14)):
                part = cube[first:last + 1]
                total = part.sum(axis=0)
                peak = np.where(np.isfinite(total), np.nanmax(part, axis=0), np.nan)
                np.testing.assert_array_equal(rows[name]['totalQ75Mm'], reference(total, (.75,))[0], strict=True)
                np.testing.assert_array_equal(rows[name]['max1hQ75Mm'], reference(peak, (.75,))[0], strict=True)


if __name__ == '__main__':
    unittest.main()
