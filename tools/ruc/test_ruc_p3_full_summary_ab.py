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


    def test_exact_production_writer_full_chunk_and_tail(self):
        """Actual production writer and packers; only summary callable differs."""
        import contextlib
        import io
        import json
        import tempfile
        from ruc_pack import pack_eps_members
        from test_ruc_p3_phase_profile import load_subject

        # A real 4096-point block and a one-cell tail. Distinct values at
        # both sides of the boundary prevent a silent skip or duplicate.
        source = np.random.default_rng(20261129).gamma(1.7, 3.2, (28, 20, 4097))
        source[:, :, 0] = np.nan
        source[:, :, 1] = 0.0
        source[:, :, 2] = .2
        source[:, :, 3] = 5.0
        source[:, :, 4095] = 3.0
        source[:, :, 4096] = 9.0
        source[7, 0, 4096] = np.nan
        source[8, 1, 4096] = np.inf
        source[9, 2, 4096] = -np.inf
        before = hashlib.sha256(source.tobytes()).hexdigest()

        def run_writer(summarize, root, label):
            # Two independent AST namespaces, no production module mutation.
            writer = load_subject(pack_eps_members, summarize, pack_cell_major,
                                  EPS_SUMMARY_FIELDS)
            members = root / (label + '-members.bin')
            summary = root / (label + '-summary.bin')
            with warnings.catch_warnings(), contextlib.redirect_stdout(io.StringIO()) as log:
                warnings.simplefilter('ignore', RuntimeWarning)
                writer(source, members, summary, 4096)
            rows = [line for line in log.getvalue().splitlines()
                    if line.startswith('RUC_P3_EPS_TIMINGS ')]
            self.assertEqual(len(rows), 1)
            timing = json.loads(rows[0].split(' ', 1)[1])
            self.assertEqual((timing['chunks'], timing['points'], timing['validTimes'],
                              timing['members']), (2, 4097, 28, 20))
            return members, summary

        def same_file(left, right, expected_bytes):
            self.assertEqual(left.stat().st_size, expected_bytes)
            self.assertEqual(right.stat().st_size, expected_bytes)
            with left.open('rb') as a, right.open('rb') as b:
                while True:
                    block = a.read(1024 * 1024)
                    self.assertEqual(block, b.read(1024 * 1024))
                    if not block:
                        break

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            ref_members, ref_summary = run_writer(self.ref, root, 'reference')
            new_members, new_summary = run_writer(candidate_full_summary, root, 'candidate')
            same_file(ref_members, new_members, 4097 * 28 * 20 * 2)
            same_file(ref_summary, new_summary, 4097 * 28 * 6 * 2)

            # Decode independent point-time-member/field offsets, not just
            # matching hashes. NoData wire sentinel must differ from zero.
            members = np.memmap(new_members, dtype='<u2', mode='r',
                                shape=(4097, 28, 20))
            summary = np.memmap(new_summary, dtype='<i2', mode='r',
                                shape=(4097, 28, 6))
            self.assertTrue((members[0] == 65535).all())
            self.assertTrue((summary[0] == -32768).all())
            self.assertTrue((members[1] == 0).all())
            self.assertTrue((summary[1] == 0).all())
            self.assertTrue((summary[2, :, 0] == 0).all())
            self.assertTrue((summary[3, :, 1] == 0).all())
            self.assertTrue((members[4095] == 300).all())
            self.assertTrue((summary[4095, :, 2:] == 300).all())
            self.assertEqual(int(members[4096, 7, 0]), 65535)
            self.assertEqual(int(members[4096, 8, 1]), 65535)
            self.assertEqual(int(members[4096, 9, 2]), 65535)
            self.assertTrue((summary[4096, :, :2] == 1000).all())
            self.assertTrue((summary[4096, :, 2:] == 900).all())
            del members, summary

            # Negative control: alter one non-quantile field only in the tail.
            def wrong_tail(block):
                data = candidate_full_summary(block)
                if block.shape[2] == 1:
                    data['precipitation_mean'] = data['precipitation_mean'] + 1
                return data
            bad_members, bad_summary = run_writer(wrong_tail, root, 'tampered')
            same_file(ref_members, bad_members, 4097 * 28 * 20 * 2)
            with self.assertRaises(AssertionError):
                same_file(ref_summary, bad_summary, 4097 * 28 * 6 * 2)
            self.assertEqual(hashlib.sha256(source.tobytes()).hexdigest(), before)



if __name__ == '__main__':
    unittest.main()
