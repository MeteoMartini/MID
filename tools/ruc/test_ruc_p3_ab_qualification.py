#!/usr/bin/env python3
"""Adversarial offline P3 receipt comparisons, no DWD network or publisher."""
import contextlib
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import ruc_p3_ab_qualification as qualification
from datetime import datetime, timezone, timedelta
from ruc_p3_ab_qualification import compare, inspect, report, REQUIRED, STAGES


def fixture(variant='baseline', hour=0):
    return {
        'schema':'mid.ruc.p3-ab-trial.v1', 'variant':variant,
        'run':(datetime(2026,11,1,tzinfo=timezone.utc)+timedelta(hours=hour)).strftime('%Y-%m-%dT%H:%MZ'),
        'sourceTreeSha256':'a'*64, 'inputInventorySha256':'b'*64,
        'contractSha256':'c'*64, 'outputInventorySha256':'d'*64,
        'gridSha256':'e'*64, 'epsMembers':20, 'hourlyLeadCount':28,
        'physicalBytes':490_000_000, 'gates':dict.fromkeys(REQUIRED,True),
        'stageSeconds':{k:float(i+1) for i,k in enumerate(STAGES)}
    }


class RucP3ABTests(unittest.TestCase):
    def test_identical_pair_and_non_authorization(self):
        a,b=fixture(),fixture('candidate')
        self.assertEqual(compare(a,b)['ratio'],1.0)
        x=report([b,a])
        self.assertEqual(x['pairedRuns'],1)
        self.assertFalse(x['publicationAuthorized'])
        self.assertFalse(x['productionSloAuthorized'])
        self.assertFalse(x['sourceReceiptsIndependentlyVerified'])
    def test_verified_speedup_only_for_identical_output(self):
        a,b=fixture(),fixture('candidate')
        b['stageSeconds']['decode']=.5
        self.assertLess(compare(a,b)['ratio'],1)
        b['outputInventorySha256']='f'*64
        with self.assertRaisesRegex(ValueError,'different input'):compare(a,b)
    def test_mixed_inputs_or_scientific_contracts(self):
        for field in ('run','sourceTreeSha256','inputInventorySha256','contractSha256','outputInventorySha256','gridSha256','physicalBytes'):
            a,b=fixture(),fixture('candidate')
            b[field]=('2026-11-01T01:00Z' if field == 'run' else
                      'f'*64 if type(a[field]) is str else a[field]+1)
            with self.subTest(field=field):
                inspect(a); inspect(b)
                with self.assertRaisesRegex(ValueError, 'different input.*: '+field+'$'):
                    compare(a,b)
        for field, message in (('epsMembers', 'expected 20'),
                               ('hourlyLeadCount', 'expected 28')):
            a,b=fixture(),fixture('candidate')
            b[field]+=1
            with self.subTest(field=field), self.assertRaisesRegex(ValueError,message):
                compare(a,b)
    def test_missing_never_zero_and_no_duplicate_runs(self):
        for rows in ([], [fixture()], [fixture(),fixture()], [fixture(),fixture('candidate'),fixture('candidate')]):
            with self.subTest(count=len(rows)),self.assertRaises(ValueError):report(rows)
    def test_timing_nan_infinity_bool_and_negative(self):
        for duration in (None,0,-1,True,float('nan'),float('inf'),'1'):
            r=fixture();r['stageSeconds']['decode']=duration
            with self.subTest(duration=str(duration)),self.assertRaises(ValueError):inspect(r)
    def test_unrepresentable_durations_and_ratios_rejected(self):
        for left,right in ((1e-320,1.0),(1.0,1e-320),(1e-10,1e-10),(1000,1e-6)):
            a,b=fixture(),fixture('candidate')
            a['stageSeconds']=dict.fromkeys(STAGES,left)
            b['stageSeconds']=dict.fromkeys(STAGES,right)
            with self.subTest(left=left,right=right),self.assertRaisesRegex(ValueError,'outside report precision'):
                compare(a,b)
        a,b=fixture(),fixture('candidate')
        b['stageSeconds']=dict.fromkeys(STAGES,0.000001)
        self.assertGreater(compare(a,b)['ratio'],0)
        self.assertGreater(compare(a,b)['candidateSeconds'],0)

    def test_huge_integer_duration_rejected_as_invalid_evidence(self):
        row=fixture();row['stageSeconds']['download']=10**1000
        with self.assertRaisesRegex(ValueError,'stage duration'):inspect(row)

    def test_false_or_missing_gates_rejected(self):
        for name in REQUIRED:
            r=fixture();r['gates'][name]=False
            with self.subTest(name=name),self.assertRaises(ValueError):inspect(r)
            del r['gates'][name]
            with self.assertRaises(ValueError):inspect(r)
    def test_strict_grid_and_budget(self):
        for value in (900_000_000,0,-1,True,1.5):
            r=fixture();r['physicalBytes']=value
            with self.subTest(value=value),self.assertRaises(ValueError):inspect(r)
        for key in ('sourceTreeSha256','inputInventorySha256','contractSha256','outputInventorySha256','gridSha256'):
            r=fixture();r[key]='a'*63
            with self.assertRaises(ValueError):inspect(r)
    def test_run_time_utc_and_invalid(self):
        for run in ('2026-11-01T01:00+01:00','2026-11-01T01:00','bad','2026-11-01T01:00:01Z','2026-11-01T01:30Z'):
            r=fixture();r['run']=run
            with self.subTest(run=run),self.assertRaises(ValueError):inspect(r)
    def test_aggregate_median_and_nearest_rank_p95(self):
        rows=[]
        for h in range(4):
            a,b=fixture(hour=h),fixture('candidate',hour=h)
            b['stageSeconds']={k:v*(1+h/10) for k,v in a['stageSeconds'].items()}
            rows.extend((a,b))
        result=report(rows)
        self.assertEqual(result['pairedRuns'],4)
        self.assertEqual(result['observationSpanHours'],4)
        self.assertEqual(result['observedPairedHours'],4)
        self.assertEqual(result['missingHourlySlots'],0)
        self.assertTrue(result['descriptiveP95Only'])
        self.assertAlmostEqual(result['medianCandidateToBaselineRatio'],1.15)
        self.assertEqual(result['p95CandidateToBaselineRatio'],1.3)

    def test_odd_median(self):
        rows=[]
        for h,ratio in enumerate((1.3,1.0,1.2)):
            a,b=fixture(hour=h),fixture('candidate',hour=h)
            b['stageSeconds']={k:v*ratio for k,v in a['stageSeconds'].items()}
            rows.extend((a,b))
        self.assertAlmostEqual(report(rows)['medianCandidateToBaselineRatio'],1.2)

    def test_report_output_exclusive_creation_and_existing_file(self):
        with tempfile.TemporaryDirectory() as directory:
            trials=Path(directory)/'trials.json'
            output=Path(directory)/'report.json'
            trials.write_text(json.dumps([fixture(),fixture('candidate')]),encoding='utf-8')
            argv=['qualification','--trials',str(trials),'--output',str(output)]
            with patch('sys.argv',argv):
                qualification.main()
                first=output.read_bytes()
                self.assertEqual(json.loads(first)['pairedRuns'],1)
                with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as exc:
                    qualification.main()
                self.assertEqual(exc.exception.code,2)
            self.assertEqual(output.read_bytes(),first)

    def test_report_never_overwrites_concurrent_output(self):
        with tempfile.TemporaryDirectory() as directory:
            trials=Path(directory)/'trials.json'
            output=Path(directory)/'report.json'
            trials.write_text(json.dumps([fixture(),fixture('candidate')]),encoding='utf-8')
            argv=['qualification','--trials',str(trials),'--output',str(output)]
            sentinel=b'concurrent-writer\n'
            def create_competing_file(rows):
                result=report(rows)
                with output.open('xb') as competing:
                    competing.write(sentinel)
                return result
            with patch('sys.argv',argv), patch.object(qualification,'report',side_effect=create_competing_file):
                with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit) as exc:
                    qualification.main()
                self.assertEqual(exc.exception.code,2)
            self.assertEqual(output.read_bytes(),sentinel)

    def test_missing_hourly_pairs_not_covered_by_span(self):
        a,b=fixture(hour=0),fixture('candidate',hour=0)
        c,d=fixture(hour=3),fixture('candidate',hour=3)
        result=report([a,b,c,d])
        self.assertEqual(result['observedPairedHours'],2)
        self.assertEqual(result['observationSpanHours'],4)
        self.assertEqual(result['missingHourlySlots'],2)

    def test_equivalent_utc_spellings_pair_as_one_hour(self):
        a,b=fixture(),fixture('candidate')
        b['run']=b['run'][:-1]+':00Z'
        self.assertEqual(compare(a,b)['run'],a['run'])
        result=report([b,a])
        self.assertEqual(result['pairedRuns'],1)
        self.assertEqual(result['missingHourlySlots'],0)

    def test_duplicate_utc_hour_aliases_rejected(self):
        a,b=fixture(),fixture('candidate')
        c,d=fixture(),fixture('candidate')
        c['run']=c['run'][:-1]+':00Z'
        d['run']=d['run'][:-1]+':00Z'
        for rows in ([a,b,c],[a,b,d],[a,b,c,d]):
            with self.assertRaisesRegex(ValueError,'duplicate trial'):report(rows)

    def test_noncanonical_run_spellings_rejected(self):
        for run in ('20261101T0000Z','2026-W44-7T00:00Z','2026-11-01 00:00Z',
                    '2026-11-01T00:00:00.000Z','2026-02-30T00:00Z','2026-11-01T24:00Z'):
            r=fixture();r['run']=run
            with self.subTest(run=run),self.assertRaises(ValueError):inspect(r)

    def test_normalized_chronology_across_midnight(self):
        rows=[fixture(v,h) for h in (25,23) for v in ('baseline','candidate')]
        rows[0]['run']=rows[0]['run'][:-1]+':00Z'
        result=report(rows)
        self.assertEqual(result['observationSpanHours'],3)
        self.assertEqual(result['missingHourlySlots'],1)
        self.assertEqual([x['run'] for x in result['pairs']],
                         ['2026-11-01T23:00Z','2026-11-02T01:00Z'])

    def test_large_sample_does_not_authorize_slo_or_wall_clock(self):
        for stride in (1,2):
            rows=[fixture(v,h*stride) for h in range(20) for v in ('baseline','candidate')]
            result=report(rows)
            self.assertEqual(result['pairedRuns'],20)
            self.assertEqual(result['missingHourlySlots'],19*(stride-1))
            self.assertTrue(result['descriptiveP95Only'])
            self.assertFalse(result['productionSloAuthorized'])
            self.assertFalse(result['sourceReceiptsIndependentlyVerified'])
            self.assertEqual(result['timingBasis'],'sum-of-reported-stage-durations-not-wall-clock')


if __name__=='__main__':
    unittest.main()
