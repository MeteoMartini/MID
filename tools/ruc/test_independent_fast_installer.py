import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import install_fast_pages as installer

RELEASE = 'b' * 40
AUTH = {'repository': 'MeteoMartini/MID-Data', 'publisherSha': 'a'*40, 'activationQualified': True}


class IndependentFastInstallerTests(unittest.TestCase):
    def test_versioned_authority_is_root_bound_missing_fails_and_activation_needs_exact_cutover_profile(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);(root/'contracts').mkdir();(root/'ci/github/workflows').mkdir(parents=True)
            with patch.object(installer,'__file__',str(root/'tools/ruc/install_fast_pages.py')):
                with self.assertRaisesRegex(ValueError,'missing versioned'):installer.independent_authority()
                path=root/'contracts/ruc-data-publisher.json';path.write_text(json.dumps({**AUTH,'activationQualified':False}))
                self.assertIsNone(installer.independent_authority())
                path.write_text(json.dumps(AUTH));(root/'ci/github/workflows/install-mid.yml').write_bytes(b'wrong profile')
                with self.assertRaisesRegex(ValueError,'profile not promoted'):installer.independent_authority()
                repo=Path(__file__).resolve().parents[2]
                for old in ['ci/github/staged/independent-data-cutover-install-mid.yml',
                            'tools/ci/fixtures/native-install-mid-before-worker-visibility.yml']:
                    (root/'ci/github/workflows/install-mid.yml').write_bytes((repo/old).read_bytes())
                    with self.assertRaisesRegex(ValueError,'profile not promoted'):installer.independent_authority()
                active=repo/'ci/github/workflows/install-mid.yml'
                (root/'ci/github/workflows/install-mid.yml').write_bytes(active.read_bytes())
                self.assertEqual(installer.independent_authority(),AUTH)

    def test_independent_retain_never_downloads_or_copies_an_app_pages_archive(self):
        with tempfile.TemporaryDirectory() as d:
            dist=Path(d)/'dist';dist.mkdir();proof=Path(d)/'proof.json'
            admitted={'schema':'mid.independent-fast-installer-proof.v1','releaseSha':RELEASE,'authority':AUTH,'fast':{'run':'2026-12-13T16:00'}}
            with (patch.object(installer,'independent_authority',return_value=AUTH),
                  patch.object(installer,'independent_admission',return_value=admitted),
                  patch.object(installer,'active_pages',side_effect=AssertionError('legacy archive path forbidden'))):
                installer.retain(RELEASE,dist,proof)
                self.assertEqual(json.loads(proof.read_bytes()),admitted)
                self.assertFalse((dist/'ruc').exists())

    def test_new_data_model_does_not_invalidate_the_same_app_release_or_publisher(self):
        with tempfile.TemporaryDirectory() as d:
            dist=Path(d)/'dist';dist.mkdir();proof=Path(d)/'proof.json'
            document={'schema':'mid.independent-fast-installer-proof.v1','releaseSha':RELEASE,'authority':AUTH,'fast':{'run':'2026-12-13T15:00'}}
            proof.write_text(json.dumps(document))
            with (patch.object(installer,'independent_authority',return_value=AUTH),
                  patch.object(installer,'independent_admission',return_value={**document,'fast':{'run':'2026-12-13T16:00'}}) as live):
                installer.verify(RELEASE,dist,proof);live.assert_called_once_with(RELEASE,dist,AUTH)
                document['releaseSha']='c'*40;proof.write_text(json.dumps(document))
                with self.assertRaises(ValueError):installer.verify(RELEASE,dist,proof)

    def test_independent_admission_rejects_reintroduced_data_and_wrong_checkout(self):
        with tempfile.TemporaryDirectory() as d:
            dist=Path(d);(dist/'ruc').mkdir()
            with patch.object(installer.subprocess,'check_output',return_value=RELEASE):
                with self.assertRaisesRegex(ValueError,'RUC namespace'):installer.independent_admission(RELEASE,dist,AUTH)
            with patch.object(installer.subprocess,'check_output',return_value='c'*40):
                with self.assertRaisesRegex(ValueError,'release identity'):installer.independent_admission(RELEASE,dist,AUTH)

    def test_real_admission_calls_current_endpoint_and_native_consumer_with_explicit_availability(self):
        with tempfile.TemporaryDirectory() as d:
            dist=Path(d)
            for state in [
                {'fastAvailable':True,'issuerVerified':True,'nativePointVerified':True},
                {'fastAvailable':False,'reason':'expired','issuerVerified':False,'nativePointVerified':False},
            ]:
                fast={'schema':'mid.independent-fast-installer-admission.v1','publisherSha':AUTH['publisherSha'],'appDataBytes':0,**state}
                with (patch.object(installer.subprocess,'check_output',side_effect=[RELEASE,json.dumps(fast)]) as call,
                      patch('independent_endpoint.verify',return_value={'dataContract':'ruc-schema-v1'}) as endpoint):
                    result=installer.independent_admission(RELEASE,dist,AUTH)
                    self.assertEqual(result['fast'],fast);endpoint.assert_called_once()
                    self.assertEqual(call.call_args_list[1].args[0],['node','tools/ruc/verify_independent_fast.mjs'])

    def test_profile_receipt_requires_verified_current_publisher_and_exact_target(self):
        with tempfile.TemporaryDirectory() as d:
            authority={**AUTH,'publisherProfiles':['d'*64]}
            base={'schema':'mid.independent-fast-installer-admission.v1',
                  'publisherSha':'c'*40,'targetPublisherSha':AUTH['publisherSha'],
                  'publisherProfileSha256':'d'*64,'appDataBytes':0,
                  'fastAvailable':True,'issuerVerified':True,'nativePointVerified':True}
            for overrides, valid in [({}, True),({'publisherProfileSha256':'e'*64},False),
                  ({'targetPublisherSha':'e'*40},False),({'issuerVerified':False},False),
                  ({'fastAvailable':False,'reason':'expired','issuerVerified':False,'nativePointVerified':False},False)]:
                with (patch.object(installer.subprocess,'check_output',side_effect=[RELEASE,json.dumps({**base,**overrides})]),
                      patch('independent_endpoint.verify',return_value={'dataContract':'ruc-schema-v1'})):
                    if valid:
                        self.assertEqual(installer.independent_admission(RELEASE,Path(d),authority)['fast'],base)
                    else:
                        with self.assertRaisesRegex(ValueError,'admission missing'):
                            installer.independent_admission(RELEASE,Path(d),authority)

    def test_exact_retained_original_receipt_remains_admissible(self):
        with tempfile.TemporaryDirectory() as d:
            previous={'publisherSha':'c'*40,'decoderSha':'d'*40,'manifestSha256':'e'*64,
                      'run':'2026-12-13T16:00','runId':42,'runAttempt':1}
            authority={**AUTH,'previousFast':previous}
            base={**previous,'schema':'mid.independent-fast-installer-admission.v1',
                  'targetPublisherSha':AUTH['publisherSha'],'appDataBytes':0,
                  'fastAvailable':True,'issuerVerified':True,'nativePointVerified':True}
            for overrides, valid in [({}, True),({'runAttempt':2},False),({'runId':43},False),
                                     ({'manifestSha256':'f'*64},False),({'targetPublisherSha':'f'*40},False)]:
                with (patch.object(installer.subprocess,'check_output',side_effect=[RELEASE,json.dumps({**base,**overrides})]),
                      patch('independent_endpoint.verify',return_value={'dataContract':'ruc-schema-v1'})):
                    if valid:
                        self.assertEqual(installer.independent_admission(RELEASE,Path(d),authority)['fast'],base)
                    else:
                        with self.assertRaisesRegex(ValueError,'admission missing'):
                            installer.independent_admission(RELEASE,Path(d),authority)

    def test_signed_rotation_admits_only_exact_configured_independent_signer_and_run(self):
        with tempfile.TemporaryDirectory() as d:
            authority={**AUTH,'publisherAuthoritySignerSha':'f'*40}
            receipt={'publisherSha':'c'*40,'treeSha':'b'*40,'profileSha256':'d'*64,
                     'signerSha':'f'*40,'runId':42,'runAttempt':1,'ownerCommentId':123}
            base={'schema':'mid.independent-fast-installer-admission.v1',
                  'publisherSha':'c'*40,'targetPublisherSha':AUTH['publisherSha'],
                  'publisherProfileSha256':'d'*64,'publisherAuthority':receipt,
                  'runId':42,'runAttempt':1,'appDataBytes':0,'fastAvailable':True,
                  'issuerVerified':True,'nativePointVerified':True}
            for overrides, valid in [({}, True),({'publisherAuthority':{**receipt,'signerSha':'e'*40}},False),
                                     ({'publisherAuthority':{**receipt,'runAttempt':2}},False),
                                     ({'publisherProfileSha256':'e'*64},False),
                                     ({'publisherAuthority':None},False)]:
                with (patch.object(installer.subprocess,'check_output',side_effect=[RELEASE,json.dumps({**base,**overrides})]),
                      patch('independent_endpoint.verify',return_value={'dataContract':'ruc-schema-v1'})):
                    if valid:
                        self.assertEqual(installer.independent_admission(RELEASE,Path(d),authority)['fast'],base)
                    else:
                        with self.assertRaisesRegex(ValueError,'admission missing'):
                            installer.independent_admission(RELEASE,Path(d),authority)


if __name__ == '__main__':unittest.main()
