import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from d2_data_authority import *

A, B, C, D, E = (i*40 for i in 'abcde')
ORIGINAL = ScienceSource(A, B)
AUTH = Authority(C, D, ORIGINAL, 123, 1)
OWN = {'id': DATA_ID, 'full_name': DATA}
RUN = {'id': 123, 'run_attempt': 1, 'head_sha': D, 'head_branch': 'main',
       'path': CALLER, 'event': 'workflow_dispatch', 'repository': OWN,
       'head_repository': OWN, 'status': 'completed', 'conclusion': 'success'}


class SourceTests(unittest.TestCase):
    def get(self, head, tree, *, status='ahead', protected=True, base=A, behind=0):
        def read(path):
            self.assertNotIn('/branches/main', path)
            if path.endswith('/branches/mid-stable'):
                return {'name':'mid-stable', 'protected':protected, 'commit':{'sha':head}}
            if path.endswith('/git/commits/'+head):
                return {'sha':head,'tree':{'sha':tree}}
            if path.endswith('/git/commits/'+A):
                return {'sha':A,'tree':{'sha':B}}
            if '/compare/' in path:
                return {'status':status,'merge_base_commit':{'sha':base},'base_commit':{'sha':A},
                        'ahead_by':1,'behind_by':behind}
            self.fail(path)
        return read

    def test_exact_promotion_pin(self):
        self.assertEqual(pin_science(self.get(A,B)), ORIGINAL)
        self.assertEqual(preserve_science(self.get(A,B), ORIGINAL), ORIGINAL)

    def test_app_promotion_does_not_change_original_science(self):
        self.assertEqual(preserve_science(self.get(E,C), ORIGINAL), ORIGINAL)

    def test_unprotected_stable_and_rollback_fail_closed(self):
        for getter in (self.get(A,B,protected=False), self.get(E,C,status='diverged'),
                       self.get(E,C,base=C), self.get(E,C,behind=1), self.get(A,C)):
            with self.subTest(getter=getter), self.assertRaises(ValueError):
                preserve_science(getter, ORIGINAL)

    def test_source_has_no_untrusted_sha_fallback(self):
        for value in ('0'*40,'',None,'main'):
            with self.assertRaises(ValueError):
                ScienceSource(value,B)


class ArtifactTests(unittest.TestCase):
    def get(self, *, change_job=None, change_artifact=None, duplicates=False, wrong_final=False):
        count=0
        def read(path):
            nonlocal count
            if path.endswith('/jobs?per_page=100'):
                return {'total_count':1,'jobs':[{ 'name':'D2 authority / Independently pinned science and native D2 originals',
                    'head_sha':D, 'run_id':123,'run_attempt':1,'conclusion':'success','status':'completed',
                    'steps':[{'name':'Reverify exact independent signer, caller, run and subject before archival',
                              'conclusion':'success'}],**(change_job or {})}]}
            if path.endswith('/artifacts?per_page=100'):
                a={'id':555,'name':'mid-d2-data-original-protected-attested-123-1','expired':False,
                   'digest':'sha256:'+'1'*64,'workflow_run':{'id':123,'head_sha':D},'size_in_bytes':123,
                   **(change_artifact or {})}
                return {'total_count':2 if duplicates else 1,'artifacts':[a,a] if duplicates else [a]}
            count+=1
            return {**RUN,'workflow_id':999,'run_attempt':2 if wrong_final and count>1 else 1}
        return read

    def test_exact_metadata_and_original_digest(self):
        actual=resolve_data_d2_artifact(self.get(),AUTH,999)
        self.assertEqual(actual['artifactId'],555)
        self.assertEqual(actual['scienceSha'],A)

    def test_denies_ambiguous_expired_foreign_or_retried_artifacts(self):
        for getter in (self.get(change_job={'conclusion':'failure'}),
                       self.get(change_job={'steps':[]}),self.get(change_artifact={'expired':True}),
                       self.get(change_artifact={'workflow_run':{'id':123,'head_sha':E}}),
                       self.get(duplicates=True),self.get(wrong_final=True)):
            with self.subTest(getter=getter),self.assertRaises(ValueError):
                resolve_data_d2_artifact(getter,AUTH,999)


class SignatureTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.index = Path(self.tmp.name)/'index.json'
        self.index.write_text(json.dumps({'schema':'mid.icon-d2.native-fields.v2',
            'productionApproved':True, 'sourceApprovalCommitSha':A, 'nativePoints':542040}))
        self.digest = hashlib.sha256(self.index.read_bytes()).hexdigest()

    def output(self, digest=None, attempt=1):
        return [{'verificationResult':{'statement':{'predicateType':PREDICATE,
                 'predicate':{'runDetails':{'metadata':{'invocationId':f'https://github.com/{DATA}/actions/runs/123/attempts/{attempt}'}}},
                 'subject':[{'digest':{'sha256':digest or self.digest}}]}}}]

    def test_calls_pinned_signer_and_separate_source_digest(self):
        def verify(cmd, **kwargs):
            self.assertEqual(cmd[:3], ['gh','attestation','verify'])
            for flag, value in [('--repo',DATA),('--signer-workflow',SIGNER),
                    ('--signer-digest',C),('--source-digest',D),('--source-ref','refs/heads/main')]:
                self.assertEqual(cmd[cmd.index(flag)+1],value)
            self.assertIn('--deny-self-hosted-runners',cmd)
            self.assertTrue(kwargs['check'])
            return subprocess.CompletedProcess(cmd,0,stdout=json.dumps(self.output()))
        self.assertEqual(verify_data_d2_signature(self.index,AUTH,RUN,runner=verify),self.digest)

    def test_rejects_foreign_caller_pr_wrong_run_attempt_sha_or_uncompleted(self):
        for overrides in ({'head_repository':{'id':22,'full_name':DATA}}, {'event':'pull_request'},
            {'path':'.github/workflows/publish.yml'}, {'run_attempt':2}, {'head_sha':A},
            {'conclusion':'failure'}, {'head_branch':'other'}, {'id':124}, {'status':'in_progress'}):
            with self.subTest(overrides=overrides),self.assertRaises(ValueError):
                verify_data_d2_signature(self.index,AUTH,{**RUN,**overrides},runner=lambda *_a,**_k:self.fail())

    def test_rejects_wrong_subject_self_approval_and_wrong_science(self):
        def wrong(cmd,**kwargs):
            return subprocess.CompletedProcess(cmd,0,stdout=json.dumps(self.output('f'*64)))
        with self.assertRaisesRegex(ValueError,'subject'):
            verify_data_d2_signature(self.index,AUTH,RUN,runner=wrong)
        def wrong_attempt(cmd,**kwargs):
            return subprocess.CompletedProcess(cmd,0,stdout=json.dumps(self.output(attempt=2)))
        with self.assertRaisesRegex(ValueError,'subject'):
            verify_data_d2_signature(self.index,AUTH,RUN,runner=wrong_attempt)
        value=json.loads(self.index.read_text())
        for patch in ({'productionApproved':False},{'sourceApprovalCommitSha':E},{'nativePoints':1}):
            self.index.write_text(json.dumps({**value,**patch}))
            with self.assertRaisesRegex(ValueError,'science commit'):
                verify_data_d2_signature(self.index,AUTH,RUN,runner=lambda *_a,**_k:self.fail())

    def test_rejects_unavailable_verifier_symlink_and_mutation(self):
        with self.assertRaisesRegex(ValueError,'verification failed'):
            verify_data_d2_signature(self.index,AUTH,RUN,runner=lambda *_a,**_k: (_ for _ in ()).throw(FileNotFoundError()))
        link=self.index.with_name('link.json');link.symlink_to(self.index)
        with self.assertRaisesRegex(ValueError,'symlinked'):
            verify_data_d2_signature(link,AUTH,RUN,runner=lambda *_a,**_k:self.fail())
        def mutate(cmd,**kwargs):
            self.index.write_bytes(self.index.read_bytes()+b' ')
            return subprocess.CompletedProcess(cmd,0,stdout=json.dumps(self.output()))
        with self.assertRaisesRegex(ValueError,'changed during verification'):
            verify_data_d2_signature(self.index,AUTH,RUN,runner=mutate)


class WorkflowTests(unittest.TestCase):
    def test_exact_dormant_mirrors_and_original_science_checks(self):
        root=Path(__file__).resolve().parents[2]
        name='mid-d2-data-authority.yml'
        w=(root/'.github/workflows'/name).read_text()
        self.assertEqual(w,(root/'ci/github/workflows'/name).read_text())
        self.assertEqual(w,(root/'workflow-patches'/name).read_text())
        self.assertIn('on:\n  workflow_call:',w)
        self.assertNotIn('  schedule:',w)
        self.assertNotIn('  workflow_dispatch:',w)
        self.assertNotIn('deploy-pages@',w)
        self.assertNotIn('secrets: inherit',w)
        self.assertNotIn('contents: write',w)
        self.assertIn('for lead in 1 2 3 4 5 6 12 24 48',w)
        self.assertIn("r['frames']==72",w)
        self.assertIn('pilot_dwd_domain_inventory.py',w)
        self.assertIn('approve_d2_originals_protected.py',w)
        self.assertIn('--signer-digest "$SIGNER_SHA"',w)
        self.assertIn('--source-digest "$GITHUB_SHA"',w)
        self.assertIn('--commit "$SCIENCE_SHA"',w)
        self.assertEqual(w.count('d2_signing_source.py recheck --checkout science-source'),3)
        self.assertEqual(w.count('d2_signing_preflight.mjs'),3)


if __name__ == '__main__':
    unittest.main()
