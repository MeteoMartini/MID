#!/usr/bin/env python3
"""Offline regressions: retries, atomic staging and early GRIB coverage."""
import bz2
import io
from contextlib import redirect_stdout
import os
import threading
import ssl
from urllib3.exceptions import MaxRetryError,SSLError as PoolSSLError
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import Mock, patch
import requests
import fetch_and_build_ruc as fetch
from test_meteo_integrity import MeteoIntegrityTests  # also collected by the existing CI unittest.main()
from test_grib_bitmap import DwdNativeBitmapTests  # mandatory bitmap/nodata and negative fixtures
from test_grib_metadata import DwdGribMetadataTests  # full ecCodes real-header fixtures in CI
from test_real_values_reference import RealValuesReferenceTests  # frozen real values and wire golden
from test_optional_stage_parallel import OptionalStageConcurrencyTests  # bounded optional staging tests


class FetchResilience(unittest.TestCase):
    def test_real_grib_headers_and_builder_with_bzip2(self):
        from eccodes import codes_grib_new_from_samples, codes_set, codes_get_message, codes_release
        from build_ruc_bundle import read_messages, read_first_values
        import numpy as np
        base = datetime(2026, 10, 5, 18, tzinfo=timezone.utc)
        payload = bytearray()
        for hour in range(3):
            gid = codes_grib_new_from_samples('regular_ll_sfc_grib2')
            try:
                codes_set(gid, 'centre', 78)
                codes_set(gid, 'dataDate', 20261005)
                codes_set(gid, 'dataTime', 1800)
                codes_set(gid, 'step', hour)
                payload.extend(codes_get_message(gid))
            finally:
                codes_release(gid)
        expected = [base + timedelta(hours=h) for h in range(3)]
        with tempfile.TemporaryDirectory() as directory:
            plain = Path(directory) / 'fixture.grib2'
            compressed = Path(directory) / 'fixture.grib2.bz2'
            plain.write_bytes(payload)
            compressed.write_bytes(bz2.compress(payload))
            for path in (plain, compressed):
                self.assertEqual(list(fetch.grib_valid_times(path)), expected)
                fetch.validate_hourly_coverage([path], '2026-10-05T18:00', 2, 'T_2M')
                self.assertEqual([row[0] for row in read_messages(path)], expected)
            np.testing.assert_array_equal(read_first_values(plain), read_first_values(compressed))
            plain_rows = list(read_messages(plain, ensemble=True))
            compressed_rows = list(read_messages(compressed, ensemble=True))
            for left, right in zip(plain_rows, compressed_rows):
                self.assertEqual(left[:2], right[:2])
                np.testing.assert_array_equal(left[2], right[2])
            compressed.write_bytes(bz2.compress(payload)[:-12])
            with self.assertRaises((EOFError, OSError)):
                list(fetch.grib_valid_times(compressed))

    def test_transient_errors_retry_then_succeed(self):
        operation = Mock(side_effect=[requests.Timeout(), requests.ConnectionError(), 'ok'])
        with patch.object(fetch.time, 'sleep') as sleep:
            self.assertEqual(fetch.retry_network(operation, 'test'), 'ok')
        self.assertEqual(operation.call_count, 3)
        self.assertEqual(sleep.call_count, 2)

    def test_retry_bound_and_permanent_errors(self):
        operation = Mock(side_effect=requests.Timeout())
        with patch.object(fetch.time, 'sleep'), self.assertRaises(requests.Timeout):
            fetch.retry_network(operation, 'test')
        self.assertEqual(operation.call_count, 4)
        for error in (requests.exceptions.SSLError(), ValueError('invalid data')):
            operation = Mock(side_effect=error)
            with self.assertRaises(type(error)):
                fetch.retry_network(operation, 'test')
            self.assertEqual(operation.call_count, 1)
        for status, calls in ((404, 1), (403, 1), (429, 4), (503, 4)):
            response = requests.Response()
            response.status_code = status
            operation = Mock(side_effect=requests.HTTPError(response=response))
            with patch.object(fetch.time, 'sleep'), self.assertRaises(requests.HTTPError):
                fetch.retry_network(operation, 'test')
            self.assertEqual(operation.call_count, calls)

    def wrapped_tls(self,error):
        return requests.exceptions.SSLError(MaxRetryError(None,'https://opendata.dwd.de/fixture',PoolSSLError(error)))

    def test_typed_tls_eof_retries_with_original_bound_and_verification(self):
        eof=self.wrapped_tls(ssl.SSLEOFError(8,'abrupt EOF'))
        operation=Mock(side_effect=[eof,'complete'])
        with patch.object(fetch.time,'sleep') as sleep:
            self.assertEqual(fetch.retry_network(operation,'TLS EOF'),'complete')
        self.assertEqual(operation.call_count,2);self.assertEqual(sleep.call_count,1)
        operation=Mock(side_effect=eof)
        with patch.object(fetch.time,'sleep'),self.assertRaises(requests.exceptions.SSLError):fetch.retry_network(operation,'TLS bound')
        self.assertEqual(operation.call_count,4)
        session=fetch.session()
        try:self.assertIs(session.verify,True)
        finally:session.close()

    def test_certificate_unknown_and_eof_text_remain_fatal(self):
        certificate=self.wrapped_tls(ssl.SSLCertVerificationError(1,'certificate verification failed'))
        eof=self.wrapped_tls(ssl.SSLEOFError(8,'EOF'))
        eof.__context__=certificate
        ambiguous=self.wrapped_tls(ssl.SSLEOFError(8,'EOF'));ambiguous.__context__=ssl.SSLError(1,'unknown native SSL failure')
        for error in [certificate,eof,ambiguous,requests.exceptions.SSLError('SSLEOFError text is not a typed cause')]:
            operation=Mock(side_effect=error)
            with patch.object(fetch.time,'sleep') as sleep,self.assertRaises(requests.exceptions.SSLError):fetch.retry_network(operation,'fatal TLS')
            self.assertEqual(operation.call_count,1);sleep.assert_not_called()

    def test_tls_eof_stream_never_reuses_a_partial_file(self):
        eof=self.wrapped_tls(ssl.SSLEOFError(8,'abrupt stream EOF'))
        def partial():
            yield b'partial'*25
            raise eof
        first=Mock();first.__enter__=Mock(return_value=first);first.__exit__=Mock(return_value=False);first.iter_content=Mock(return_value=partial())
        complete=b'complete GRIB transport bytes'*20
        second=Mock();second.__enter__=Mock(return_value=second);second.__exit__=Mock(return_value=False);second.iter_content=Mock(return_value=iter([complete]))
        with tempfile.TemporaryDirectory() as td:
            target=Path(td)/'source.grib2'
            with patch.object(fetch.requests,'get',side_effect=[first,second]) as get,patch.object(fetch.time,'sleep'):
                fetch.download_one('https://opendata.dwd.de/fixture',target)
            self.assertEqual(get.call_count,2);self.assertEqual(target.read_bytes(),complete);self.assertFalse(target.with_suffix('.grib2.part').exists())

    def test_directory_retry(self):
        response = Mock()
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=False)
        response.text = '<a href="2026-10-05T18:00/">run</a>'
        session = Mock()
        session.get.side_effect = [requests.Timeout(), response]
        with patch.object(fetch.time, 'sleep'):
            self.assertEqual(fetch.index(session, 'https://example.invalid/'), ['2026-10-05T18:00/'])

    def test_stream_retry_atomic_and_completed_file_reused(self):
        def response(chunks):
            r = Mock()
            r.__enter__ = Mock(return_value=r)
            r.__exit__ = Mock(return_value=False)
            r.iter_content.return_value = chunks
            return r
        def broken():
            yield b'x' * 90
            raise requests.exceptions.ChunkedEncodingError('truncated')
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'data.grib2'
            with patch.object(fetch.requests, 'get', side_effect=[response(broken()), response([b'y' * 120])]) as get, patch.object(fetch.time, 'sleep'):
                fetch.download_one('https://example.invalid/data', target)
                self.assertEqual(target.read_bytes(), b'y' * 120)
                self.assertFalse(target.with_suffix('.grib2.part').exists())
                fetch.download_one('https://example.invalid/data', target)
                self.assertEqual(get.call_count, 2)

    def test_failed_stream_never_leaves_completed_file(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'data.grib2'
            with patch.object(fetch.requests, 'get', side_effect=requests.Timeout()), patch.object(fetch.time, 'sleep'), self.assertRaises(requests.Timeout):
                fetch.download_one('https://example.invalid/data', target)
            self.assertFalse(target.exists())
            self.assertFalse(target.with_suffix('.grib2.part').exists())

    def test_coverage_uses_actual_validity_not_filenames(self):
        base = datetime(2026, 10, 5, 18, tzinfo=timezone.utc)
        valid = [base + timedelta(hours=i) for i in range(3)]
        with patch.object(fetch, 'grib_valid_times', return_value=valid):
            fetch.validate_hourly_coverage([Path('fake')], '2026-10-05T18:00', 2, 'T_2M')
        with patch.object(fetch, 'grib_valid_times', return_value=[base]), self.assertRaisesRegex(RuntimeError, 'data-incomplete.*T_2M'):
            fetch.validate_hourly_coverage([Path('fake')], '2026-10-05T18:00', 2, 'T_2M')

    def test_duplicate_core_validity_rejected(self):
        base = datetime(2026, 10, 5, 18, tzinfo=timezone.utc)
        valid = [base, base, base + timedelta(hours=1)]
        with patch.object(fetch, 'grib_valid_times', return_value=valid), self.assertRaisesRegex(RuntimeError, 'duplicate'):
            fetch.validate_hourly_coverage([Path('fixture')], '2026-10-05T18:00', 1, 'T_2M')

    def test_foreign_run_header_rejected_before_full_decode(self):
        from eccodes import codes_grib_new_from_samples, codes_set, codes_get_message, codes_release
        gid = codes_grib_new_from_samples('regular_ll_sfc_grib2')
        try:
            codes_set(gid, 'centre', 78)
            codes_set(gid, 'dataDate', 20261005)
            codes_set(gid, 'dataTime', 1200)
            data = codes_get_message(gid)
        finally:
            codes_release(gid)
        with tempfile.TemporaryDirectory() as directory:
            fixture = Path(directory) / 'foreign-run.grib2'
            fixture.write_bytes(data)
            with self.assertRaisesRegex(ValueError, 'initialization'):
                fetch.validate_hourly_coverage([fixture], '2026-10-05T18:00', 0, 'T_2M')

    def test_eps_header_inventory_fails_closed(self):
        run='2026-10-05T18:00'
        start=datetime(2026,10,5,18,tzinfo=timezone.utc)
        complete=[(start+timedelta(hours=h),m) for h in range(28) for m in range(1,21)]
        with patch.object(fetch,'eps_grib_headers',return_value=iter(complete)):
            fetch.validate_eps_header_coverage([Path('eps.grib2')],run,27)
        incomplete=[item for item in complete if item!=(start+timedelta(hours=19),4)]
        with patch.object(fetch,'eps_grib_headers',return_value=iter(incomplete)),self.assertRaisesRegex(RuntimeError,'missing members.*4'):
            fetch.validate_eps_header_coverage([Path('eps.grib2')],run,27)
        with patch.object(fetch,'eps_grib_headers',return_value=iter(complete+[complete[0]])),self.assertRaisesRegex(RuntimeError,'duplicate member'):
            fetch.validate_eps_header_coverage([Path('eps.grib2')],run,27)
        with patch.object(fetch,'eps_grib_headers',return_value=iter(complete+[(start,0)])),self.assertRaisesRegex(RuntimeError,'unexpected member'):
            fetch.validate_eps_header_coverage([Path('eps.grib2')],run,27)

    def test_incomplete_eps_aborts_before_deterministic_and_optional_downloads(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            with patch.object(fetch,'stage_tree',return_value=['eps.grib2']) as stage,patch.object(fetch,'validate_eps_header_coverage',side_effect=RuntimeError('data-incomplete: RUC-EPS')),self.assertRaisesRegex(RuntimeError,'RUC-EPS'):
                fetch.build_candidate(Mock(),'2026-10-05T18:00',root/'stage',root/'output',27)
            self.assertEqual(stage.call_count,1)
            self.assertIn('/icon-d2-ruc-eps/',stage.call_args.args[1])
            self.assertFalse((root/'output').exists())

    def test_incomplete_core_aborts_before_optional_or_eps(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            with patch.object(fetch, 'stage_tree', return_value=['fake.grib2']) as stage, patch.object(fetch, 'validate_eps_header_coverage'), patch.object(fetch, 'validate_hourly_coverage', side_effect=RuntimeError('data-incomplete')), self.assertRaises(RuntimeError):
                fetch.build_candidate(Mock(), '2026-10-05T18:00', root/'stage', root/'output', 14)
            self.assertEqual(stage.call_count, 2)
            self.assertFalse((root/'output').exists())


    def test_optional_staging_isolated_and_failed_partial_is_removed(self):
        class IndependentSession:
            def __enter__(self):
                return self
            def __exit__(self, *args):
                return False
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            failed = root / 'rapid-optional' / 'BAD'
            failed.mkdir(parents=True)
            (failed / 'partial.grib2').write_bytes(b'unqualified')
            tasks = []
            def fake_stage(session, url, path, hours, label, **kwargs):
                tasks.append((url, kwargs.get('max_download_workers')))
                if '/BAD/' in url:
                    raise RuntimeError('GRIB incomplete')
                return ['valid.grib2']
            with patch.object(fetch, 'RAPID_OPTIONAL_15', ('BAD', 'GOOD')), \
                 patch.object(fetch, 'RAPID_STATE_OPTIONAL_15', ()), \
                 patch.object(fetch, 'SPECIALIST_HOURLY_OPTIONAL', ()), \
                 patch.object(fetch, 'PHASE_HOURLY_OPTIONAL', ()), \
                 patch.object(fetch, 'session', side_effect=lambda: IndependentSession()), \
                 patch.object(fetch, 'stage_tree', side_effect=fake_stage), \
                 patch.dict(os.environ, {'MID_RUC_DOWNLOAD_WORKERS':'8'}):
                output=io.StringIO()
                with redirect_stdout(output):
                    self.assertEqual(fetch.stage_optional_parameters('2026-10-05T18:00',root,27),1)
                self.assertIn('RUC_OPTIONAL_STAGE run=2026-10-05T18:00',output.getvalue())
                self.assertIn('available=1 total=2 workers=2x4',output.getvalue())
            self.assertFalse(failed.exists())
            self.assertEqual(len(tasks),2)
            self.assertEqual({n for _,n in tasks},{4})

    def test_download_worker_sessions_are_thread_isolated_reused_and_closed(self):
        # Four GRIB leads with two pool workers: two independent HTTP sessions
        # are reused within their threads, never shared or left open.
        run='2026-11-01T00:00'
        base=f'{fetch.DET_BASE}/T_2M/r/{run}/'
        files=[base+f'T_2M_PT{n:03d}H00M.grib2' for n in range(4)]
        barrier=threading.Barrier(2,timeout=5)
        sessions=[];ownership={};seen=[];lock=threading.Lock()
        def new_session():
            obj=Mock()
            with lock:sessions.append(obj)
            return obj
        def download(url,target):
            current=getattr(fetch._RUC_HTTP_WORKER,'client',None)
            self.assertIsNotNone(current)
            thread=threading.get_ident()
            with lock:
                self.assertIs(ownership.setdefault(thread,current),current)
                seen.append((thread,current))
            if 'PT000' in url or 'PT001' in url:
                barrier.wait()
        with tempfile.TemporaryDirectory() as directory, \
             patch.object(fetch,'crawl_files',return_value=files), \
             patch.object(fetch,'session',side_effect=new_session), \
             patch.object(fetch,'download_one',side_effect=download), \
             patch.dict(os.environ,{'MID_RUC_DOWNLOAD_WORKERS':'2'}):
            out=fetch.stage_tree(Mock(),base,Path(directory)/'source',3,'native unit',
                                 mode='hourly',max_download_workers=2)
        self.assertEqual(len(out),4)
        self.assertEqual(len(sessions),2)
        self.assertEqual(len(ownership),2)
        self.assertEqual(len(seen),4)
        self.assertEqual(len(set(map(id,sessions))),2)
        for obj in sessions:obj.close.assert_called_once_with()

    def test_download_session_closes_even_when_one_grib_fails(self):
        run='2026-11-01T00:00'
        base=f'{fetch.DET_BASE}/PMSL/r/{run}/'
        files=[base+f'PMSL_PT{n:03d}H00M.grib2' for n in range(2)]
        barrier=threading.Barrier(2,timeout=5)
        sessions=[]
        def new_session():
            obj=Mock();sessions.append(obj);return obj
        def download(url,target):
            self.assertIsNotNone(getattr(fetch._RUC_HTTP_WORKER,'client',None))
            barrier.wait()
            if 'PT000' in url:raise ValueError('invalid DWD native header')
        with tempfile.TemporaryDirectory() as directory, \
             patch.object(fetch,'crawl_files',return_value=files), \
             patch.object(fetch,'session',side_effect=new_session), \
             patch.object(fetch,'download_one',side_effect=download), \
             patch.dict(os.environ,{'MID_RUC_DOWNLOAD_WORKERS':'2'}), \
             self.assertRaisesRegex(ValueError,'invalid DWD native header'):
            fetch.stage_tree(Mock(),base,Path(directory)/'source',1,'native unit',
                             mode='hourly',max_download_workers=2)
        self.assertEqual(len(sessions),2)
        for obj in sessions:obj.close.assert_called_once_with()


    def test_download_one_uses_thread_owned_keepalive_without_global_fallback(self):
        # Verifies the actual network selection, not just the thread initializer.
        content=b'GRIB'+b'x'*100
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def raise_for_status(self):pass
            def iter_content(self,size):yield content
        client=Mock()
        client.get.return_value=Response()
        with tempfile.TemporaryDirectory() as directory:
            target=Path(directory)/'real.grib2'
            with patch.object(fetch.requests,'get',side_effect=AssertionError('unpooled HTTP forbidden')):
                fetch._RUC_HTTP_WORKER.client=client
                try:
                    fetch.download_one('https://opendata.dwd.de/test.grib2',target)
                finally:
                    del fetch._RUC_HTTP_WORKER.client
            self.assertEqual(target.read_bytes(),content)
            client.get.assert_called_once()
            self.assertFalse(target.with_suffix('.grib2.part').exists())

    def test_download_one_outside_pool_retains_legacy_get_behavior(self):
        content=b'GRIB'+b'x'*100
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def raise_for_status(self):pass
            def iter_content(self,size):yield content
        self.assertFalse(hasattr(fetch._RUC_HTTP_WORKER,'client'))
        with tempfile.TemporaryDirectory() as directory:
            target=Path(directory)/'external.grib2'
            with patch.object(fetch.requests,'get',return_value=Response()) as getter:
                fetch.download_one('https://opendata.dwd.de/test.grib2',target)
            getter.assert_called_once()
            self.assertEqual(target.read_bytes(),content)



class ExpiredDwdCandidateSafety(unittest.TestCase):
    """Offline replay of observed 00Z/01Z stale fallback, no network or GRIB."""

    def test_exact_four_hour_boundary_and_five_minute_future_tolerance(self):
        clock=lambda hour,minute,second=0:datetime(2026,11,11,hour,minute,second,tzinfo=timezone.utc)
        self.assertTrue(fetch.candidate_within_publication_window('2026-11-11T00:00',now=clock(4,0)))
        self.assertFalse(fetch.candidate_within_publication_window('2026-11-11T00:00',now=clock(4,0,1)))
        self.assertFalse(fetch.candidate_within_publication_window('2026-11-11T00:00',now=clock(4,12)))
        self.assertTrue(fetch.candidate_within_publication_window('2026-11-11T01:00',now=clock(4,12)))
        self.assertFalse(fetch.candidate_within_publication_window('2026-11-11T01:00',now=clock(5,2)))
        self.assertTrue(fetch.candidate_within_publication_window('2026-11-11T02:00',now=clock(5,2)))
        self.assertTrue(fetch.candidate_within_publication_window('2026-11-11T00:00',
            now=datetime(2026,11,10,23,55,tzinfo=timezone.utc)))
        self.assertFalse(fetch.candidate_within_publication_window('2026-11-11T00:00',
            now=datetime(2026,11,10,23,54,59,tzinfo=timezone.utc)))
        for bad in (None,'','2026-11-11T99:00','2026-02-30T00:00','../path','2026-11-11T00:00?token=x'):
            with self.subTest(bad=bad):
                self.assertFalse(fetch.candidate_within_publication_window(bad,now=clock(4,0)))
        self.assertFalse(fetch.candidate_within_publication_window(
            '2026-11-11T00:00',now=datetime(2026,11,11,4,0)))

    def test_incomplete_newest_eps20_never_triggers_expired_older_download(self):
        # 04:12 UTC: 01Z incomplete EPS20, 00Z is already too old.
        # Verify the actual automatic CLI selection rather than only a helper.
        current=datetime(2026,11,11,4,12,tzinfo=timezone.utc)
        with tempfile.TemporaryDirectory() as directory:
            with patch('sys.argv',['ruc','--output',str(Path(directory)/'out')]), \
                 patch.object(fetch,'session',return_value=Mock()), \
                 patch.object(fetch,'common_runs',
                     return_value=['2026-11-11T01:00','2026-11-11T00:00']), \
                 patch.object(fetch,'build_candidate',side_effect=RuntimeError('EPS20 incomplete')) as build, \
                 patch.object(fetch,'report_run'), \
                 patch('sys.stderr',new_callable=io.StringIO) as errors:
                with self.assertRaises(SystemExit) as failed:
                    fetch.main(now=current)
            self.assertIn('outside established',str(failed.exception))
            self.assertIn('2026-11-11T00:00',errors.getvalue())
            self.assertEqual(build.call_count,1)
            self.assertEqual(build.call_args.args[1],'2026-11-11T01:00')

    def test_valid_fallback_and_explicit_historical_replay_remain_intact(self):
        current=datetime(2026,11,11,3,59,tzinfo=timezone.utc)
        with tempfile.TemporaryDirectory() as directory:
            with patch('sys.argv',['ruc','--output',str(Path(directory)/'out')]), \
                 patch.object(fetch,'session',return_value=Mock()), \
                 patch.object(fetch,'common_runs',
                     return_value=['2026-11-11T01:00','2026-11-11T00:00']), \
                 patch.object(fetch,'build_candidate',
                     side_effect=[RuntimeError('EPS20 incomplete'),'2026-11-11T00:00']) as build, \
                 patch.object(fetch,'report_run'):
                self.assertIsNone(fetch.main(now=current))
            self.assertEqual(build.call_count,2)
            with patch('sys.argv',['ruc','--output',str(Path(directory)/'out'),
                                   '--run','2026-10-05T18:00']), \
                 patch.object(fetch,'session',return_value=Mock()), \
                 patch.object(fetch,'build_candidate',
                     return_value='2026-10-05T18:00') as build, \
                 patch.object(fetch,'report_run'):
                self.assertIsNone(fetch.main(now=current))
            build.assert_called_once()


if __name__ == '__main__':
    unittest.main()
