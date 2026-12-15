"""Tests for the read-only packed-core identity diagnostic."""
import hashlib
from pathlib import Path
import tempfile
import unittest

import numpy as np

from ruc_probe_core_identity import packed_core_identity


class ProbeCoreIdentityTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "deterministic.bin"
        self.data = np.array([[[1, -32768], [0, 3]], [[-2, 4], [5, 0]],
                              [[7, 8], [-32768, -9]]], dtype="<i2")
        self.names = ("temperature", "direction")
        self.times = ("2026-12-15T09:00", "2026-12-15T10:00")

    def proof(self, data=None, block_points=2):
        data = self.data if data is None else data
        original = data.tobytes(order="C")
        self.path.write_bytes(original)
        return packed_core_identity(
            self.path, point_count=3, field_names=self.names, valid_times=self.times,
            expected_sha256=hashlib.sha256(original).hexdigest(),
            block_points=block_points,
        )

    def test_exact_packed_order_and_point_block_invariance(self):
        one, all_at_once = self.proof(block_points=1), self.proof(block_points=3)
        self.assertEqual(one, all_at_once)
        self.assertEqual(one["sha256"], hashlib.sha256(self.data.tobytes()).hexdigest())
        for fi, field in enumerate(one["fields"]):
            self.assertEqual(field["sha256"], hashlib.sha256(self.data[:, :, fi].tobytes()).hexdigest())
            for ti, row in enumerate(field["validTimes"]):
                self.assertEqual(row["sha256"], hashlib.sha256(self.data[:, ti, fi].tobytes()).hexdigest())
        self.assertEqual(one["fields"][0]["validTimes"][1]["packedMissingCount"], 1)
        self.assertEqual(one["fields"][0]["validTimes"][1]["packedZeroCodeCount"], 1)

    def test_one_quantized_cell_changes_only_its_field_and_valid_time(self):
        original = self.proof()
        data = self.data.copy()
        data[1, 0, 1] += 1
        changed = self.proof(data)
        self.assertNotEqual(original["sha256"], changed["sha256"])
        self.assertEqual(original["fields"][0], changed["fields"][0])
        self.assertNotEqual(original["fields"][1]["sha256"], changed["fields"][1]["sha256"])
        self.assertNotEqual(original["fields"][1]["validTimes"][0], changed["fields"][1]["validTimes"][0])
        self.assertEqual(original["fields"][1]["validTimes"][1], changed["fields"][1]["validTimes"][1])

    def test_reject_truncated_wrong_digest_or_duplicate_axes(self):
        original = self.data.tobytes()
        args = dict(point_count=3, field_names=self.names, valid_times=self.times,
                    expected_sha256=hashlib.sha256(original).hexdigest())
        self.path.write_bytes(original[:-2])
        with self.assertRaisesRegex(ValueError, "length"):
            packed_core_identity(self.path, **args)
        self.path.write_bytes(original)
        with self.assertRaisesRegex(ValueError, "digest changed"):
            packed_core_identity(self.path, **{**args, "expected_sha256": "0"*64})
        with self.assertRaisesRegex(ValueError, "shape/identity"):
            packed_core_identity(self.path, **{**args, "field_names": ("wind", "wind")})
        with self.assertRaisesRegex(ValueError, "shape/identity"):
            packed_core_identity(self.path, **{**args, "valid_times": (self.times[0],)*2})


if __name__ == "__main__":
    unittest.main()
