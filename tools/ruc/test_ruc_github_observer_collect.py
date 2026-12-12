#!/usr/bin/env python3
"""Offline, adversarial checks for GitHub RUC observer evidence collection."""
import hashlib
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).parent))
from ruc_github_observer_collect import (collect, parse_observed_runs, safe_redirect_host,
                                         MAX_PAGES, MAX_ZIP_BYTES, select_bounded_polls, index_repository_artifacts,
                                         read_core_remaining, EXACT_RUN_CORE_RESERVE, MAX_RUN_ARTIFACT_PAGES)
from test_ruc_observer_artifact_bundle import status, directory, readback

CUTOFF = '2026-11-01T12:00:00Z'
SHA = 'a' * 40


def run(run_id=42, attempt=1, when='2026-11-01T10:20:00Z', **overrides):
    obj={'id':run_id,'run_attempt':attempt,'created_at':when,'head_branch':'main',
         'head_sha':SHA,'event':'schedule','status':'completed','conclusion':'success'}
    obj.update(overrides)
    return obj


def zipped(run_id=42, attempt=1, *, valid=True):
    prefix=f'{run_id}-{attempt}'
    b=io.BytesIO()
    with ZipFile(b,'w') as z:
        s=status(run_id,attempt,True,1,True)
        if not valid: s['mainSha']='b'*40
        z.writestr(f'ruc-observer-status-{prefix}.json',json.dumps(s))
        z.writestr(f'dwd-observation-{prefix}.jsonl',json.dumps(directory())+'\n')
        z.writestr(f'ruc-e2e-{prefix}.json',json.dumps(readback()))
    return b.getvalue()


class Reader:
    def __init__(self, runs=None, artifacts=None, zips=None, jobs=None):
        self.runs = list(runs if runs is not None else [run()])
        self.artifacts=artifacts or {}
        self.zips=zips or {}
        self.repository_artifact_calls = 0
        self.run_artifact_calls = 0
        self.jobs = jobs or {}
        self.run_job_calls = 0
    def list_runs(self,page):
        if page==1:return {'workflow_runs':list(self.runs)}
        return {'workflow_runs':[]}
    def list_repository_artifacts(self,page):
        self.repository_artifact_calls += 1
        rows=[row for group in self.artifacts.values() for row in group]
        return {'total_count':len(rows),'artifacts':rows if page == 1 else []}
    def list_run_artifacts(self,run_id,page):
        self.run_artifact_calls += 1
        rows=list(self.artifacts.get(run_id,[]))
        return {'total_count':len(rows),
                'artifacts':rows[(page - 1)*100:page*100]}
    def download_zip(self,artifact_id):return self.zips[artifact_id]
    def list_run_jobs(self,run_id):
        self.run_job_calls += 1
        return self.jobs.get(run_id, {'total_count':0, 'jobs':[]})


def artifact(id=111, run_id=42, attempt=1, data=None, **extra):
    if data is None:data=zipped(run_id,attempt)
    record={'id':id,'name':f'dwd-ruc-observation-{run_id}-{attempt}',
            'size_in_bytes':len(data),'expired':False,'digest':'sha256:'+hashlib.sha256(data).hexdigest(),
            'workflow_run':{'id':run_id,'head_sha':SHA,'head_branch':'main'}}
    record.update(extra)
    return record


class Collector(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name)
    def check(self,client):return collect(client,cutoff_utc=CUTOFF,output_dir=self.root/'report')

    def test_real_zip_is_verified_preserved_and_not_slo(self):
        raw=zipped(); client=Reader(artifacts={42:[artifact(data=raw)]}, zips={111:raw})
        summary=self.check(client)
        self.assertEqual(summary['directorySamples'],1)
        self.assertEqual(summary['publicReadbacks'],1)
        self.assertEqual(summary['missingGitHubRunAttemptArtifacts'],0)
        self.assertTrue(summary['observerRunRecords'][0]['archiveDigestVerified'])
        self.assertFalse(summary['productionSloAuthorized'])
        self.assertEqual((self.root/'report'/'directory.jsonl').read_text().count('\n'),1)
        self.assertEqual((self.root/'report'/'artifacts'/'dwd-ruc-observation-42-1.zip').read_bytes(),raw)

    def test_historical_lineage_gated_success_does_not_fake_broken_archive(self):
        """Original 2026-11-01 release-window step pattern, not original DWD data."""
        history = run()
        steps = [
            ('SHA-gebundenen Stable/Main-Releasezustand vor jeder Probe prüfen','success'),
            ('DWD-Verzeichnisverfügbarkeit ohne GRIB-Download beobachten','skipped'),
            ('Öffentlichen Pages-/Worker-Readback separat erfassen (kein App-/SLO-Beweis)','skipped'),
            ('Stichproben für sieben Tage auswertbar sichern','skipped'),
        ]
        job = {'run_id':42,'run_attempt':1,'head_sha':SHA,'name':'observe',
               'status':'completed','conclusion':'success',
               'steps':[{'name':name,'conclusion':state} for name,state in steps]}
        client=Reader(runs=[history],jobs={42:{'total_count':1,'jobs':[job]}})
        summary=self.check(client)
        self.assertEqual(summary['missingGitHubRunAttemptArtifacts'],1)
        self.assertEqual(client.run_job_calls,1)
        self.assertEqual(summary['observerRunRecords'][0]['artifactState'],'missing-or-unavailable')
        self.assertEqual(summary['observerRunRecords'][0]['artifactAbsenceClass'],
                         'lineage-gated-no-sampling-or-zip')
        self.assertEqual(summary['noArtifactEntryProvenance']['classes'],
                         {'lineage-gated-no-sampling-or-zip':1})
        self.assertEqual((summary['directorySamples'],summary['publicReadbacks']),(0,0))
        self.assertFalse(summary['productionSloAuthorized'])

    def test_expected_github_skip_is_not_a_broken_upload_or_job_api_call(self):
        client=Reader(runs=[run(conclusion='skipped')])
        summary=self.check(client)
        self.assertEqual(client.run_job_calls,0)
        self.assertEqual(summary['observerRunRecords'][0]['artifactAbsenceClass'],
                         'expected-workflow-skip-no-zip')
        self.assertEqual(summary['noArtifactEntryProvenance']['totalAbsentZipEntries'],1)
        self.assertFalse(summary['productionSloAuthorized'])

    def test_completed_success_missing_zip_without_matching_gate_stays_unknown(self):
        state={'run_id':42,'run_attempt':1,'head_sha':SHA,'name':'observe',
               'status':'completed','conclusion':'success',
               'steps':[{'name':'DWD-Verzeichnisverfügbarkeit ohne GRIB-Download beobachten',
                         'conclusion':'success'}]}
        report=self.check(Reader(jobs={42:{'total_count':1,'jobs':[state]}}))
        self.assertEqual(report['observerRunRecords'][0]['artifactAbsenceClass'],
                         'unverified-success-no-zip')
        self.assertEqual(report['directorySamples'],0)

    def test_github_job_sha_or_attempt_mismatch_fails_before_archive(self):
        for mismatch in ({'head_sha':'f'*40},{'run_attempt':99}):
            job={'run_id':42,'run_attempt':1,'head_sha':SHA,'name':'observe',
                 'status':'completed','conclusion':'success','steps':[]}
            job.update(mismatch)
            with self.subTest(mismatch=mismatch), self.assertRaisesRegex(ValueError,'identity mismatch'):
                self.check(Reader(jobs={42:{'total_count':1,'jobs':[job]}}))
            self.assertFalse((self.root/'report').exists())

    def test_incomplete_success_job_pagination_fails_closed(self):
        with self.assertRaisesRegex(ValueError,'job inventory'):
            self.check(Reader(jobs={42:{'total_count':2,'jobs':[]}}))
        self.assertFalse((self.root/'report').exists())

    def test_missing_zip_is_gap_not_zero(self):
        report=self.check(Reader())
        self.assertEqual(report['missingGitHubRunAttemptArtifacts'],1)
        self.assertEqual(report['directorySamples'],0)
        self.assertEqual(report['publicReadbacks'],0)
        self.assertEqual(report['observerRunRecords'][0]['artifactState'],'missing-or-unavailable')

    def test_github_run_head_and_zip_release_source_must_agree(self):
        raw=zipped()
        client=Reader(runs=[run(head_sha='f'*40)],artifacts={42:[artifact(data=raw)]},zips={111:raw})
        with self.assertRaisesRegex(ValueError,'observer status SHA differs'):
            self.check(client)
        self.assertFalse((self.root/'report').exists())

    def test_api_tampered_digest_rejects_atomically(self):
        raw=zipped(); bad=artifact(data=raw,digest='sha256:'+'f'*64)
        with self.assertRaisesRegex(ValueError,'SHA-256 mismatch'):
            self.check(Reader(artifacts={42:[bad]},zips={111:raw}))
        self.assertFalse((self.root/'report').exists())

    def test_invalid_zip_identity_rejects(self):
        raw=zipped(77)
        with self.assertRaisesRegex(ValueError,'unsafe|mismatch'):
            self.check(Reader(artifacts={42:[artifact(data=raw)]},zips={111:raw}))
        self.assertFalse((self.root/'report').exists())

    def test_invalid_original_source_sha_rejects(self):
        raw=zipped(valid=False)
        with self.assertRaisesRegex(ValueError,'SHA consensus'):
            self.check(Reader(artifacts={42:[artifact(data=raw)]},zips={111:raw}))

    def test_expired_zip_is_gap(self):
        report=self.check(Reader(artifacts={42:[artifact(expired=True)]}))
        self.assertEqual(report['missingGitHubRunAttemptArtifacts'],1)
        self.assertEqual(report['observerRunRecords'][0]['artifactState'],'expired')

    def test_incomplete_run_is_no_download(self):
        client=Reader(runs=[run(status='in_progress',conclusion=None)],artifacts={42:[artifact()]})
        report=self.check(client)
        self.assertEqual(report['observerRunRecords'][0]['artifactState'],'incomplete-run')
        self.assertEqual(report['directorySamples'],0)

    def test_failed_github_run_never_claims_positive_observation(self):
        raw=zipped()
        client=Reader(runs=[run(conclusion='failure')],artifacts={42:[artifact(data=raw)]},zips={111:raw})
        result=self.check(client)
        self.assertEqual(result['observerRunRecords'][0]['artifactState'],'non-success-run')
        self.assertEqual(result['directorySamples'],0)

    def test_github_artifact_wrong_run_identity_rejected(self):
        raw=zipped()
        x=artifact(data=raw,workflow_run={'id':100})
        with self.assertRaisesRegex(ValueError,'identity mismatch'):
            self.check(Reader(artifacts={42:[x]},zips={111:raw}))

    def test_untrusted_sha_or_event_rejected(self):
        for value in (run(head_sha='a'),run(event='pull_request'),run(head_branch='other'),run(id=True)):
            with self.subTest(value=value), self.assertRaises(ValueError):
                parse_observed_runs(Reader(runs=[value]), __import__('datetime').datetime(2026,11,1,12,tzinfo=__import__('datetime').timezone.utc))

    def test_trusted_watchdog_completed_workflow_run_may_be_observed(self):
        # The workflow itself gates the upstream source, event and branch.
        result=self.check(Reader(runs=[run(event='workflow_run')]))
        self.assertEqual(result['expectedGitHubRunAttempts'],1)
        self.assertEqual(result['directorySamples'],0)
        self.assertFalse(result['productionSloAuthorized'])

    def test_duplicate_api_run_rejected(self):
        with self.assertRaisesRegex(ValueError,'duplicate'):
            self.check(Reader(runs=[run(),run()]))

    def test_duplicate_api_artifacts_rejected(self):
        with self.assertRaisesRegex(ValueError,'duplicate'):
            self.check(Reader(artifacts={42:[artifact(),artifact(id=112)]}))

    def test_reject_unbounded_artifact_listing(self):
        class Bad(Reader):
            def list_repository_artifacts(self,page):return {'total_count':101,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'pagination'):
            self.check(Bad())

    def test_reject_size_budget_before_download(self):
        with self.assertRaisesRegex(ValueError,'size'):
            self.check(Reader(artifacts={42:[artifact(size_in_bytes=MAX_ZIP_BYTES+1)]}))

    def test_reject_incomplete_pagination(self):
        class Infinite(Reader):
            def list_runs(self,p):
                return {'workflow_runs':[run(run_id=p*100+i) for i in range(100)]}
        with self.assertRaisesRegex(ValueError,'unbounded|pagination'):
            parse_observed_runs(Infinite(),__import__('datetime').datetime(2026,11,1,12,tzinfo=__import__('datetime').timezone.utc))

    def test_old_records_outside_window_not_counted(self):
        result=self.check(Reader(runs=[run(when='2026-10-01T09:00:00Z')]))
        self.assertEqual(result['expectedGitHubRunAttempts'],0)
        self.assertEqual(result['distinctGitHubRunsSelected'],0)

    def test_redirect_host_security(self):
        self.assertTrue(safe_redirect_host('https://productionresultssa0.blob.core.windows.net/token'))
        self.assertTrue(safe_redirect_host('https://api.github.com/repos/MeteoMartini/MID/actions/runs'))
        for s in ['http://evil.githubusercontent.com/foo','https://github.com.evil.com/foo',
                  'https://user:pass@github.com/','https://evil.com/','https://github.com/x#fragment']:
            self.assertFalse(safe_redirect_host(s),s)

    def test_schedule_and_fallback_same_quarter_are_not_independent(self):
        source=[run(42, when='2026-11-01T10:18:00Z'),
                run(43, when='2026-11-01T10:23:00Z', event='workflow_run')]
        chosen, suppressed=select_bounded_polls([
            {'runId':x['id'], 'runAttempt':1,'createdAtUtc':x['created_at'],
             'event':x['event'],'status':'completed','conclusion':x['conclusion']} for x in source])
        self.assertEqual([x['runId'] for x in chosen],[42])
        self.assertEqual([x['runId'] for x in suppressed],[43])
        out=self.check(Reader(runs=source))
        self.assertEqual(out['expectedGitHubRunAttempts'],1)
        self.assertEqual(out['observerRunRecords'][0]['runId'],42)
        self.assertEqual(out['supersededSameSlotRuns'],1)
        self.assertEqual(out['originalGithubObserverRunsInWindow'],2)
        self.assertEqual(out['directorySamples'],0)
        self.assertFalse(out['productionSloAuthorized'])

    def test_successful_fallback_wins_over_failed_schedule(self):
        rows=[run(42,when='2026-11-01T10:18:00Z',conclusion='failure'),
              run(43,when='2026-11-01T10:23:00Z',event='workflow_run')]
        src=[{'runId':x['id'],'runAttempt':1,'createdAtUtc':x['created_at'],
              'event':x['event'],'status':x['status'],'conclusion':x['conclusion']} for x in rows]
        chosen,suppressed=select_bounded_polls(src)
        self.assertEqual([x['runId'] for x in chosen],[43])
        self.assertEqual([x['runId'] for x in suppressed],[42])
        report=self.check(Reader(runs=rows))
        self.assertEqual(report['observerRunRecords'][0]['runId'],43)

    def test_fallback_is_selected_when_schedule_is_missing(self):
        result=self.check(Reader(runs=[run(event='workflow_run',when='2026-11-01T10:23:00Z')]))
        self.assertEqual(result['expectedGitHubRunAttempts'],1)
        self.assertEqual(result['supersededSameSlotRuns'],0)

    def test_bulk_repository_inventory_replaces_per_run_calls(self):
        client=Reader(runs=[run(42,when='2026-11-01T10:18:00Z'),
                            run(43,when='2026-11-01T10:48:00Z')])
        report=self.check(client)
        self.assertEqual(report['expectedGitHubRunAttempts'],2)
        # One initial inventory page plus one authenticated first-page
        # recheck prevents a concurrent GitHub upload from shifting offsets.
        self.assertEqual(client.repository_artifact_calls,2)
        self.assertEqual(report['missingGitHubRunAttemptArtifacts'],2)
        self.assertEqual(report['artifactInventoryFetchMode'],'bounded-repository-pagination')

    def test_bulk_inventory_requires_full_pages_and_consistent_total(self):
        class MissingPage(Reader):
            def list_repository_artifacts(self,page):
                return {'total_count':101,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'pagination'):
            self.check(MissingPage())
        class CountChanges(Reader):
            def list_repository_artifacts(self,page):
                if page==1:
                    return {'total_count':101,'artifacts':[{'id':i,'name':'other'} for i in range(100)]}
                return {'total_count':102,'artifacts':[{'id':101,'name':'other'}]}
        with self.assertRaisesRegex(ValueError,'pagination changed'):
            self.check(CountChanges())

    def test_concurrent_artifact_upload_restarts_entire_inventory_no_partial_reuse(self):
        class OneConcurrentUpload(Reader):
            def __init__(self):
                super().__init__()
                self.calls = []
            def list_repository_artifacts(self,page):
                self.calls.append(page)
                # First scan gets 101 records and a concurrent +1 upload.
                # Second scan must re-list page 1, fetch both complete pages,
                # and confirm the first page did not shift during the scan.
                if len(self.calls) <= 2:
                    if page == 1:
                        return {'total_count':101,'artifacts':[{'id':k,'name':'other'} for k in range(1,101)]}
                    return {'total_count':102,'artifacts':[{'id':101,'name':'other'},{'id':102,'name':'other'}]}
                rows=list(range(1,103))
                return {'total_count':102,'artifacts':[
                    {'id':k,'name':'other'} for k in rows[(page-1)*100:page*100]]}
        reader=OneConcurrentUpload()
        found,mode=index_repository_artifacts(reader,[])
        self.assertEqual(found,{})
        self.assertEqual(mode,'bounded-repository-pagination')
        self.assertEqual(reader.calls,[1,2,1,2,1])

    def test_persistent_concurrent_upload_never_forges_missing_observation(self):
        class AlwaysChanges(Reader):
            def list_repository_artifacts(self,page):
                if page==1:
                    return {'total_count':101,'artifacts':[{'id':k,'name':'other'} for k in range(1,101)]}
                return {'total_count':102,'artifacts':[{'id':101,'name':'other'},{'id':102,'name':'other'}]}
        with self.assertRaisesRegex(ValueError,'after 3 full attempts'):
            index_repository_artifacts(AlwaysChanges(),[])

    def test_same_total_but_shifted_first_page_rejected_as_race(self):
        class SameTotalShiftingFirstPage(Reader):
            def __init__(self):
                super().__init__()
                self.page_one_calls=0
            def list_repository_artifacts(self,page):
                if page==1:
                    self.page_one_calls+=1
                    head=range(1,101) if self.page_one_calls % 2 else range(2,102)
                    return {'total_count':101,'artifacts':[{'id':k,'name':'other'} for k in head]}
                return {'total_count':101,'artifacts':[{'id':101,'name':'other'}]}
        with self.assertRaisesRegex(ValueError,'after 3 full attempts'):
            index_repository_artifacts(SameTotalShiftingFirstPage(),[])

    def test_bulk_duplicate_ids_and_foreign_parent_are_rejected(self):
        class DuplicateIDs(Reader):
            def list_repository_artifacts(self,page):
                return {'total_count':2,'artifacts':[{'id':7,'name':'other'},{'id':7,'name':'other'}]}
        with self.assertRaisesRegex(ValueError,'duplicate GitHub artifact ID'):
            self.check(DuplicateIDs())
        wrong=artifact(workflow_run={'id':99})
        with self.assertRaisesRegex(ValueError,'identity mismatch'):
            self.check(Reader(artifacts={42:[wrong]}))

    def test_huge_unrelated_repository_history_uses_exact_run_artifact_api(self):
        raw=zipped()
        class Huge(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                self.repository_artifact_calls += 1
                return {'total_count':6501,'artifacts':[]}
        client=Huge(artifacts={42:[artifact(data=raw)]},zips={111:raw})
        report=self.check(client)
        self.assertEqual(report['artifactInventoryFetchMode'],'bounded-exact-run-pagination')
        self.assertEqual(report['directorySamples'],1)
        self.assertEqual(report['publicReadbacks'],1)
        self.assertEqual(report['missingGitHubRunAttemptArtifacts'],0)
        self.assertEqual(client.repository_artifact_calls,1)
        self.assertEqual(client.run_artifact_calls,1)
        self.assertTrue(report['observerRunRecords'][0]['archiveDigestVerified'])

    def test_large_inventory_per_run_missing_is_unknown_not_zero(self):
        class Huge(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                return {'total_count':6501,'artifacts':[]}
        client=Huge()
        result=self.check(client)
        self.assertEqual(result['artifactInventoryFetchMode'],'bounded-exact-run-pagination')
        self.assertEqual(result['directorySamples'],0)
        self.assertEqual(result['missingGitHubRunAttemptArtifacts'],1)
        self.assertFalse(result['productionSloAuthorized'])

    def test_large_inventory_per_run_broken_pages_fail_closed(self):
        class Huge(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                return {'total_count':6501,'artifacts':[]}
            def list_run_artifacts(self,run_id,page):
                return {'total_count':101,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'per-run artifact pagination'):
            self.check(Huge())
        self.assertFalse((self.root/'report').exists())

    def test_large_inventory_rejects_foreign_run_artifact_parent(self):
        class Huge(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                return {'total_count':6501,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'parent identity mismatch'):
            self.check(Huge(artifacts={42:[artifact(workflow_run={'id':99})]}))
        self.assertFalse((self.root/'report').exists())

    def test_large_inventory_rejects_duplicate_per_run_artifacts(self):
        class Huge(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                return {'total_count':6501,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'duplicate named GitHub observer artifacts'):
            self.check(Huge(artifacts={42:[artifact(id=111),artifact(id=112)]}))
        self.assertFalse((self.root/'report').exists())

    def test_large_inventory_readback_sha_tamper_rejected(self):
        raw=zipped()
        class Huge(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                return {'total_count':6501,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'SHA-256 mismatch'):
            self.check(Huge(artifacts={42:[artifact(data=raw,digest='sha256:'+'a'*64)]},zips={111:raw}))
        self.assertFalse((self.root/'report').exists())

    def test_core_rate_budget_headers_are_strict(self):
        headers={'X-RateLimit-Resource':'core','X-RateLimit-Remaining':'100','X-RateLimit-Limit':'1000'}
        self.assertEqual(read_core_remaining(headers),100)
        self.assertEqual(read_core_remaining(dict(headers, **{'X-RateLimit-Remaining':'0'})),0)
        for key,value in [('X-RateLimit-Resource','search'),('X-RateLimit-Remaining','-1'),
                          ('X-RateLimit-Remaining','1001'),('X-RateLimit-Remaining','nan'),
                          ('X-RateLimit-Remaining',100),('X-RateLimit-Limit','0')]:
            with self.subTest(key=key,value=value):
                self.assertIsNone(read_core_remaining(dict(headers, **{key:value})))
        self.assertIsNone(read_core_remaining({}))

    def test_persistent_short_page_recovers_from_fresh_exact_run_only(self):
        raw=zipped()
        class Short(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                self.repository_artifact_calls += 1
                # A plausible but unusable partial page must never be reused.
                return {'total_count':101,'artifacts':[artifact(id=999,digest='sha256:'+'f'*64)]}
        client=Short(artifacts={42:[artifact(data=raw)]},zips={111:raw})
        report=self.check(client)
        self.assertEqual(client.repository_artifact_calls,3)
        self.assertEqual(client.run_artifact_calls,1)
        self.assertEqual(report['artifactInventoryFetchMode'],'bounded-exact-run-pagination-after-repository-drift')
        self.assertEqual(report['observerRunRecords'][0]['artifactId'],111)
        self.assertTrue(report['observerRunRecords'][0]['archiveDigestVerified'])
        self.assertFalse(report['productionSloAuthorized'])
        self.assertFalse(report['complete168hNativeGribOrClientSloProof'])

    def test_persistent_short_page_with_insufficient_rate_budget_stops(self):
        class Short(Reader):
            remaining_core_requests = MAX_RUN_ARTIFACT_PAGES + 1 + EXACT_RUN_CORE_RESERVE - 1
            def list_repository_artifacts(self,page):
                self.repository_artifact_calls += 1
                return {'total_count':101,'artifacts':[]}
        client=Short()
        with self.assertRaisesRegex(ValueError,'page=1.*expected=101.*seen=0.*entries=0.*core budget insufficient'):
            self.check(client)
        self.assertEqual(client.repository_artifact_calls,3)
        self.assertEqual(client.run_artifact_calls,0)
        self.assertFalse((self.root/'report').exists())

    def test_persistent_short_page_does_not_bypass_exact_parent(self):
        class Short(Reader):
            remaining_core_requests = 1000
            def list_repository_artifacts(self,page):
                return {'total_count':101,'artifacts':[]}
        with self.assertRaisesRegex(ValueError,'parent identity mismatch'):
            self.check(Short(artifacts={42:[artifact(workflow_run={'id':99})]}))
        self.assertFalse((self.root/'report').exists())

    def test_huge_inventory_with_unknown_rate_budget_refuses_exact_run_scan(self):
        class HugeUnproven(Reader):
            def list_repository_artifacts(self,page):
                return {'total_count':6501,'artifacts':[]}
        client=HugeUnproven()
        with self.assertRaisesRegex(ValueError,'core budget insufficient: remaining=unknown'):
            self.check(client)
        self.assertEqual(client.run_artifact_calls,0)
        self.assertFalse((self.root/'report').exists())

    def test_existing_output_not_overwritten(self):
        (self.root/'report').mkdir()
        with self.assertRaisesRegex(ValueError,'output'):
            self.check(Reader())

    def test_two_runs_same_original_sample_refused(self):
        raw=zipped(); second=zipped(43)
        client=Reader(runs=[run(),run(43,when='2026-11-01T10:50:00Z')],artifacts={42:[artifact(data=raw)],43:[artifact(112,43,data=second)]},zips={111:raw,112:second})
        with self.assertRaisesRegex(ValueError,'duplicate'):
            self.check(client)


if __name__=='__main__':unittest.main()
