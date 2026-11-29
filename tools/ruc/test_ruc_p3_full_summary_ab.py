"""Offline tests of the exact current reference function and wire packer."""
import ast
import hashlib
from pathlib import Path
import unittest
from unittest.mock import patch
import warnings

import numpy as np

from ruc_pack import EPS_SUMMARY_FIELDS, pack_cell_major
from ruc_p3_full_summary_ab import candidate_full_summary, compare_full_summary_cube


def production_reference():
    source = Path(__file__).with_name('build_ruc_bundle.py')
    tree = ast.parse(source.read_text(encoding='utf-8'), filename=str(source))
    nodes = [n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == 'eps_summary']
    if len(nodes) != 1 or [a.arg for a in nodes[0].args.args] != ['interval']:
        raise ValueError('production reference drift: requalify')
    namespace = {'np': np}
    exec(compile(ast.Module(body=nodes, type_ignores=[]), str(source), 'exec'), namespace)
    return namespace['eps_summary']


class FullSummaryAB(unittest.TestCase):
    def setUp(self):
        self.ref = production_reference()
        self.cube = np.random.default_rng(42).gamma(1.9, 3.2, (28, 20, 23))
        self.cube[:, :, 0] = np.nan
        self.cube[:, :, 1] = 0
        self.cube[:, :, 2] = .2
        self.cube[:, :, 3] = 5
        self.cube[:, 1:, 4] = np.nan
        self.cube[:, 0, 4] = 10
        self.cube[0, 0, 5] = np.inf
        self.cube[1, 0, 5] = -np.inf
        self.cube[2, 0, 6] = 1e7

    def compare(self, cube=None, **kwargs):
        return compare_full_summary_cube(self.cube if cube is None else cube, self.ref,
                                         full_native=False, **kwargs)

    def test_strict_thresholds_missing_zero_and_extreme(self):
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', RuntimeWarning)
            old = self.ref(self.cube)
            new = candidate_full_summary(self.cube)
        for spec in EPS_SUMMARY_FIELDS:
            np.testing.assert_array_equal(old[spec.name], new[spec.name], strict=True)
            self.assertTrue(np.isnan(new[spec.name][:, 0]).all())
            self.assertTrue((new[spec.name][:, 1] == 0).all())
        self.assertTrue((new['precipitation_probability'][:, 2] == 0).all())
        self.assertTrue((new['precipitation_probability_significant'][:, 3] == 0).all())
        self.assertTrue((new['precipitation_probability'][:, 4] == 100).all())
        self.assertEqual(new['precipitation_mean'][2, 6], old['precipitation_mean'][2, 6])

    def test_stream_digest_independent_of_chunk_bound(self):
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', RuntimeWarning)
            expected = hashlib.sha256(pack_cell_major(self.ref(self.cube), EPS_SUMMARY_FIELDS)).hexdigest()
        for bound in (1, 7, 23):
            result = self.compare(chunk_points=bound)
            self.assertEqual(result['exactPackedSha256'], expected)
            self.assertEqual(result['chunks'], (23+bound-1)//bound)
            self.assertEqual(result['missingCells'], np.count_nonzero(~np.isfinite(self.cube)))
            self.assertEqual(result['finiteZeroCells'], np.count_nonzero(self.cube == 0))
            self.assertFalse(result['originalDwdInputAuthenticated'])
            self.assertFalse(result['publicationAuthorized'])
            self.assertFalse(result['productionSpeedupAuthorized'])

    def test_both_complete_algorithms_alternate_order(self):
        calls = []
        def reference(block):
            calls.append(('reference', block.shape[2], block.flags.writeable))
            return self.ref(block)
        def candidate(block):
            calls.append(('candidate', block.shape[2], block.flags.writeable))
            return candidate_full_summary(block)
        before = self.cube.copy()
        with patch('ruc_p3_full_summary_ab.candidate_full_summary', candidate):
            compare_full_summary_cube(self.cube, reference, full_native=False, chunk_points=10)
        self.assertEqual(calls, [('reference',10,False),('candidate',10,False),
                                 ('candidate',10,False),('reference',10,False),
                                 ('reference',3,False),('candidate',3,False)])
        np.testing.assert_array_equal(before, self.cube)

    def test_nonquantile_drift_and_missing_fields_rejected(self):
        for field in ('precipitation_mean','precipitation_probability','precipitation_probability_significant'):
            def wrong(block):
                data = candidate_full_summary(block)
                data[field] = data[field] + 1
                return data
            with patch('ruc_p3_full_summary_ab.candidate_full_summary', wrong), self.assertRaisesRegex(ValueError, 'differs'):
                self.compare()
        def incomplete(block):
            data = candidate_full_summary(block)
            del data['precipitation_mean']
            return data
        with patch('ruc_p3_full_summary_ab.candidate_full_summary', incomplete), self.assertRaisesRegex(ValueError, 'incomplete'):
            self.compare()

    def test_invalid_dimensions_and_bounds(self):
        for cube in (self.cube[:, :19], self.cube[:27], self.cube[:, :, :0], self.cube.astype(np.float32)):
            with self.assertRaises(ValueError):
                self.compare(cube)
        for bound in (0, True, 4097, 1.5):
            with self.assertRaises(ValueError):
                self.compare(chunk_points=bound)
        with self.assertRaises(ValueError):
            compare_full_summary_cube(self.cube, self.ref)

    def test_all_valid_member_counts_and_permutations(self):
        cube = np.random.default_rng(17).uniform(0, 150, (28, 20, 21))
        for n in range(21):
            cube[:, n:, n] = np.nan
        for order in (np.arange(20), np.arange(20)[::-1], np.random.default_rng(4).permutation(20)):
            self.compare(cube[:, order, :], chunk_points=8)


if __name__ == '__main__':
    unittest.main()
