import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest
from selector_output import MAX_BYTES, extract_report, main


def report(run='2026-12-14T22:00'):
    return {'directoryCandidateRun': run, 'gribAdmitted': False,
            'publicationAuthorized': False, 'epsRequired': False,
            'evidence': 'directory-listed, native-GRIB-not-yet-verified'}


class OriginalSelectorOutputTests(unittest.TestCase):
    def test_real_retry_diagnostic_does_not_corrupt_the_final_report(self):
        diagnostic = 'DWD directory: transient ReadTimeout; retry 2/4 in 2.1s'
        original = report()
        value, logs = extract_report((diagnostic + '\n' + json.dumps(original) + '\n').encode())
        self.assertEqual(value, original)
        self.assertEqual(logs, [diagnostic])

    def test_no_candidate_remains_absence_and_never_zero_or_authority(self):
        value, logs = extract_report((json.dumps(report(None)) + '\n').encode())
        self.assertIsNone(value['directoryCandidateRun'])
        self.assertFalse(value['gribAdmitted'])
        self.assertFalse(value['publicationAuthorized'])
        self.assertEqual(logs, [])

    def test_ambiguous_or_trailing_non_json_never_selects_an_earlier_report(self):
        valid = json.dumps(report())
        for raw in [valid + '\n' + valid, valid + '\nDWD diagnostic', '', 'null', '[]']:
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                extract_report(raw.encode())

    def test_malformed_authority_shape_or_model_run_is_rejected(self):
        cases = [dict(report(), gribAdmitted=True), dict(report(), publicationAuthorized=True),
                 dict(report(), epsRequired=0), dict(report(), unknown=False),
                 dict(report(), evidence='verified'), report(0), report('2026-12-14T22:15'),
                 report('2026-02-30T22:00'), report('2026-12-14T25:00')]
        for value in cases:
            with self.subTest(value=value), self.assertRaises(ValueError):
                extract_report(json.dumps(value).encode())

    def test_bounds_and_utf8_are_mandatory(self):
        for raw in [b'\xff', b'x' * (MAX_BYTES + 1)]:
            with self.assertRaises((ValueError, UnicodeError)):
                extract_report(raw)

    def test_actual_cli_boundary_writes_only_json_and_diagnostics_only_stderr(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, target = Path(tmp)/'stdout.log', Path(tmp)/'selection.json'
            source.write_text('DWD directory: transient ConnectionError; retry 2/4 in 2.3s\n' + json.dumps(report()))
            stdout, stderr = io.StringIO(), io.StringIO()
            with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
                main([str(source), str(target)])
            self.assertEqual(json.loads(target.read_text()), report())
            self.assertEqual(stdout.getvalue(), '')
            self.assertIn('transient ConnectionError', stderr.getvalue())
            with self.assertRaises(ValueError):
                main([str(source), str(target)])

    def test_invalid_final_report_never_creates_destination(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, target = Path(tmp)/'stdout.log', Path(tmp)/'selection.json'
            source.write_text('DWD directory: transient ReadTimeout\ninvalid final report')
            with self.assertRaises(ValueError):
                main([str(source), str(target)])
            self.assertFalse(target.exists())


if __name__ == '__main__':
    unittest.main()
