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



class ConsumerIntegrationTests(unittest.TestCase):
    """Offline routing/negative fixtures, not a native Sigstore acceptance."""
    def setUp(self):
        from d2_authority_consumer import parse_policy
        self.policy=parse_policy({'schema':'mid.d2.data-approval-policy.v1','mode':'data-oidc-v1','signerSha':C,'dataWorkflowId':999})
        self.legacy=parse_policy({'schema':'mid.d2.data-approval-policy.v1','mode':'legacy-v1','signerSha':None,'dataWorkflowId':None})
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.approval=Path(self.temp.name);self.dir=self.approval/'d2-original-approved';self.dir.mkdir()
        self.index=self.dir/'index.json';self.index.write_text(json.dumps({'schema':'mid.icon-d2.native-fields.v2','productionApproved':True,'nativePoints':542040,'sourceApprovalCommitSha':A,'run':'2026-12-14T06:00:00Z','sourceInventorySha256':'b'*64}))
        self.digest=hashlib.sha256(self.index.read_bytes()).hexdigest()
    def get(self, *, rows=None, artifact_digest='sha256:'+'1'*64, data_head=D, expired=False, changed=False):
        original={**RUN,'workflow_id':999}
        counter=0
        def read(path):
            nonlocal counter
            if path==f'repos/{DATA}/branches/main':return {'name':'main','protected':True,'commit':{'sha':data_head}}
            if path==f'repos/{MID}/branches/mid-stable':return {'name':'mid-stable','protected':True,'commit':{'sha':E}}
            if path==f'repos/{MID}/git/commits/{E}':return {'sha':E,'tree':{'sha':'f'*40}}
            if path==f'repos/{MID}/git/commits/{A}':return {'sha':A,'tree':{'sha':B}}
            if path==f'repos/{MID}/compare/{A}...{E}':return {'status':'ahead','base_commit':{'sha':A},'merge_base_commit':{'sha':A},'ahead_by':1,'behind_by':0}
            if path==f'repos/{DATA}/actions/workflows/mid-d2-data-approval.yml':return {'id':999,'path':CALLER,'state':'active'}
            if '/runs?branch=main&status=success' in path:
                current=[original] if rows is None else rows
                return {'total_count':len(current),'workflow_runs':current}
            if '/attempts/1/jobs?' in path:return {'total_count':1,'jobs':[{'name':'D2 authority / Independently pinned science and native D2 originals','head_sha':D,'run_id':123,'run_attempt':1,'status':'completed','conclusion':'success','steps':[{'name':'Reverify exact independent signer, caller, run and subject before archival','conclusion':'success'}]}]}
            if path.endswith('/artifacts?per_page=100'):
                counter+=1
                return {'total_count':1,'artifacts':[{'name':'mid-d2-data-original-protected-attested-123-1','id':555,'expired':expired,'digest':'sha256:'+'2'*64 if changed and counter>1 else artifact_digest,'size_in_bytes':123,'workflow_run':{'id':123,'head_sha':D}}]}
            if path==f'repos/{DATA}/actions/runs/123':return original
            self.fail(path)
        return read

    def test_promoted_mode_disabled_by_default_and_no_implicit_fallback(self):
        from d2_authority_consumer import parse_policy, POLICY, select_for_policy
        from unittest.mock import patch
        observed=parse_policy(json.loads(POLICY.read_bytes()))
        self.assertIn(observed.mode,('legacy-v1','data-oidc-v1'))
        if observed.mode=='legacy-v1':self.assertEqual(observed,self.legacy)
        else:self.assertTrue(sha(observed.signer_sha) and positive(observed.workflow_id))
        for patch_fields in [{'signerSha':C},{'mode':'data-oidc-v1'},{'mode':'bad'},{'extra':True}]:
            with self.assertRaises(ValueError):
                parse_policy({'schema':'mid.d2.data-approval-policy.v1','mode':'legacy-v1','signerSha':None,'dataWorkflowId':None,**patch_fields})
        with patch('d2_authority_consumer.select_legacy',side_effect=AssertionError('legacy fallback')):
            self.assertFalse(select_for_policy(self.policy,D,E,self.get(rows=[]))['available'])
            with self.assertRaises(ValueError):select_for_policy(self.policy,D,E,self.get(expired=True))

    def test_current_data_source_selected_without_requiring_current_app_science(self):
        from d2_authority_consumer import select_for_policy,resolve_downloaded
        selected=select_for_policy(self.policy,D,E,self.get())
        self.assertEqual(selected['repository'],DATA);self.assertEqual(selected['artifactId'],555)
        self.assertNotIn('scienceSha',selected,'science must not be inferred before download')
        source,context=resolve_downloaded(self.policy,selected,D,E,self.approval,self.get())
        self.assertEqual(source,A);self.assertEqual(context.authority.science,ORIGINAL)
        self.assertEqual(context.authority.data_sha,D);self.assertNotEqual(source,E)

    def test_selection_not_archive_controls_source_and_identity(self):
        from d2_authority_consumer import select_for_policy,resolve_downloaded
        selected=select_for_policy(self.policy,D,E,self.get())
        for patch_fields in [{'artifactId':556},{'artifactDigest':'sha256:'+'f'*64},{'mode':'legacy-v1'},{'repository':MID},{'dataSha':E},{'consumerScienceSha':A}]:
            with self.subTest(patch_fields=patch_fields),self.assertRaises(ValueError):
                resolve_downloaded(self.policy,{**selected,**patch_fields},D,E,self.approval,self.get())
        with self.assertRaises(ValueError):resolve_downloaded(self.policy,selected,D,E,self.approval,self.get(data_head=E))

    def test_cold_client_rejects_replayed_older_success_and_attempt(self):
        from d2_authority_consumer import select_for_policy,resolve_downloaded
        selected=select_for_policy(self.policy,D,E,self.get())
        older={**RUN,'workflow_id':999}
        for latest in ({**older,'id':124}, {**older,'run_attempt':2}):
            rows=[latest] if latest['id']==older['id'] else [older,latest]
            with self.subTest(latest=latest['id'],attempt=latest['run_attempt']):
                with self.assertRaisesRegex(ValueError,'no longer latest'):
                    resolve_downloaded(self.policy,selected,D,E,self.approval,self.get(rows=rows))

    def test_success_inventory_transition_blocks_instead_of_falling_back(self):
        from d2_authority_consumer import select_for_policy,resolve_downloaded
        older={**RUN,'workflow_id':999}
        newer={**older,'id':124}
        def growing():
            reader=self.get()
            calls=0
            def read(path):
                nonlocal calls
                if '/runs?branch=main&status=success' in path:
                    calls+=1
                    return {'total_count':1,'workflow_runs':[older]} if calls==1 else {
                        'total_count':2,'workflow_runs':[older,newer]}
                return reader(path)
            return read
        with self.assertRaisesRegex(ValueError,'inventory changed'):
            select_for_policy(self.policy,D,E,growing())
        selected=select_for_policy(self.policy,D,E,self.get())
        with self.assertRaisesRegex(ValueError,'latest selection changed'):
            resolve_downloaded(self.policy,selected,D,E,self.approval,growing())

    def test_exact_head_inventory_paginates_without_order_assumptions(self):
        from d2_authority_consumer import observe_success_inventory
        base={**RUN,'workflow_id':999}
        rows=[{**base,'id':200+i} for i in range(101)]
        def read(path):
            self.assertIn(f'head_sha={D}&per_page=100&page=',path)
            page=int(path.rsplit('=',1)[1])
            return {'total_count':101,'workflow_runs':rows[(page-1)*100:page*100]}
        observed,fingerprint=observe_success_inventory(D,read)
        self.assertEqual(len(observed),101)
        self.assertEqual(max(r['id'] for r in observed),300)
        self.assertEqual(fingerprint[0],101)

    def test_exact_head_inventory_rejects_truncation_cross_head_and_paging_drift(self):
        from d2_authority_consumer import observe_success_inventory
        base={**RUN,'workflow_id':999}
        rows=[{**base,'id':200+i} for i in range(100)]
        for response in ({'total_count':1001,'workflow_runs':rows},
                         {'total_count':101,'workflow_runs':rows[:-1]},
                         {'total_count':1,'workflow_runs':[{**base,'head_sha':E}]}):
            with self.assertRaisesRegex(ValueError,'Incomplete'):
                observe_success_inventory(D,lambda _path:response)
        for last in ({'total_count':102,'workflow_runs':[base,{**base,'id':999}]},
                     {'total_count':101,'workflow_runs':[rows[-1]]},
                     {'total_count':101,'workflow_runs':[]}):
            def read(path):
                return {'total_count':101,'workflow_runs':rows} if path.endswith('page=1') else last
            with self.assertRaisesRegex(ValueError,'Incomplete'):
                observe_success_inventory(D,read)

    def test_admission_guard_rejects_new_success_after_archive_resolution(self):
        from d2_authority_consumer import select_for_policy,resolve_downloaded
        older={**RUN,'workflow_id':999}
        newer={**older,'id':124}
        state={'rows':[older]}
        def read(path):
            return self.get(rows=state['rows'])(path)
        selected=select_for_policy(self.policy,D,E,read)
        _,context=resolve_downloaded(self.policy,selected,D,E,self.approval,read)
        context.recheck_latest()
        state['rows']=[older,newer]
        with self.assertRaisesRegex(ValueError,'latest selection changed'):
            context.recheck_latest()

    def test_pointer_commit_rejects_new_success_after_original_verification(self):
        from datetime import datetime, timezone
        from unittest.mock import patch
        from d2_authority_consumer import select_for_policy,resolve_downloaded
        from augment_compressed_native_d2 import attach, file_sha
        older={**RUN,'workflow_id':999}
        newer={**older,'id':124}
        state={'rows':[older]}
        def read(path):
            return self.get(rows=state['rows'])(path)
        selected=select_for_policy(self.policy,D,E,read)
        source,context=resolve_downloaded(self.policy,selected,D,E,self.approval,read)
        snapshot=self.approval/'snapshot';snapshot.mkdir()
        meta={'schema':'mid.dwd.ruc.grid.v2','storageProfile':'pages-lossless-v1','run':'2026-12-14T06:00','pointCount':542040,'pages':{'publishedBytes':1,'objects':[{'key':'runs/original.bin','bytes':1,'sha256':'b'*64}]}}
        root=snapshot/'latest.json';root.write_text(json.dumps(meta));before=root.read_bytes()
        (self.approval/'original-dwd-approval-report.json').write_text(json.dumps({'sourceCommitSha':A,'frames':72,'signed':False,'published':False,'indexSha256':file_sha(self.index),'originalInventorySha256':'b'*64}))
        def after_admit(_temp,_snap,_run,objects,_budget,**kwargs):
            objects.append({'key':'runs/native.bin','bytes':1,'sha256':'c'*64})
            state['rows']=[older,newer]
            return {'productionApproved':True,'nativePoints':542040,'frameCount':72,'run':'2026-12-14T06:00:00Z','bytes':1,'indexSha256':file_sha(self.index)}
        with patch('augment_compressed_native_d2.admit',side_effect=after_admit):
            with self.assertRaisesRegex(ValueError,'latest selection changed'):
                attach(snapshot,self.approval,source,now=datetime(2026,12,14,9,tzinfo=timezone.utc),independent_d2=context)
        self.assertEqual(root.read_bytes(),before)
        self.assertFalse((snapshot/'.latest-native-d2-pending').exists())

    def test_actual_consumer_context_rechecks_exact_artifact_and_signed_index(self):
        from unittest.mock import patch
        from admit_d2_native_pages import verify_native_source_signature
        context=DataD2Admission(AUTH,999,555,'sha256:'+'1'*64,self.get(),lambda:None)
        # Mock only the boundary delivery to exercise routing. The separate
        # original cryptographic tests still exercise the actual GH CLI command.
        with patch('d2_data_authority.verify_data_d2_signature',return_value=self.digest) as sig,patch('d2_release_attestation.verify_signed_release_index',side_effect=AssertionError('legacy fallback')):
            self.assertEqual(verify_native_source_signature(self.index,A,self.digest,context),self.digest)
            sig.assert_called_once()
            with self.assertRaisesRegex(ValueError,'science source'):verify_native_source_signature(self.index,E,self.digest,context)
            with self.assertRaisesRegex(ValueError,'selected immutable original'):
                verify_native_source_signature(self.index,A,self.digest,DataD2Admission(AUTH,999,555,'sha256:'+'1'*64,self.get(changed=True),lambda:None))
            with self.assertRaisesRegex(ValueError,'selected immutable original'):
                verify_native_source_signature(self.index,A,self.digest,DataD2Admission(AUTH,999,556,'sha256:'+'1'*64,self.get(),lambda:None))
        with patch('d2_data_authority.verify_data_d2_signature',side_effect=ValueError('bad signature')),patch('d2_release_attestation.verify_signed_release_index',side_effect=AssertionError('legacy fallback')):
            with self.assertRaisesRegex(ValueError,'bad signature'):verify_native_source_signature(self.index,A,self.digest,context)

    def test_independent_expired_index_requires_signature_before_optional_skip(self):
        from datetime import datetime, timezone
        from unittest.mock import patch
        from augment_compressed_native_d2 import attach_or_skip_stale
        from augment_compressed_native_d2 import file_sha
        snapshot=self.approval/'snapshot';snapshot.mkdir()
        meta={'schema':'mid.dwd.ruc.grid.v2','storageProfile':'pages-lossless-v1','run':'2026-12-15T10:00','pointCount':542040,'pages':{'publishedBytes':1,'objects':[{'key':'runs/original.bin','bytes':1,'sha256':'b'*64}]}}
        root=snapshot/'latest.json';root.write_text(json.dumps(meta));before=root.read_bytes()
        (self.approval/'original-dwd-approval-report.json').write_text(json.dumps({'sourceCommitSha':A,'frames':72,'signed':False,'published':False,'indexSha256':file_sha(self.index),'originalInventorySha256':'b'*64}))
        context=DataD2Admission(AUTH,999,555,'sha256:'+'1'*64,self.get(),lambda:None);clock=datetime(2026,12,15,12,tzinfo=timezone.utc)
        with patch.object(DataD2Admission,'verify_original',side_effect=ValueError('bad signature')):
            with self.assertRaisesRegex(ValueError,'bad signature'):
                attach_or_skip_stale(snapshot,self.approval,A,skip_stale=True,now=clock,independent_d2=context)
        with patch.object(DataD2Admission,'verify_original',return_value=self.digest) as proof:
            result=attach_or_skip_stale(snapshot,self.approval,A,skip_stale=True,now=clock,independent_d2=context)
            proof.assert_called_once();self.assertEqual(result['status'],'skipped-stale-attestation')
        self.assertEqual(root.read_bytes(),before)

    def test_checkout_policy_bytes_are_immutable_even_if_app_stable_moves(self):
        from d2_authority_consumer import verify_checkout
        root=self.approval/'source';root.mkdir()
        def git(*args):return subprocess.check_output(['git','-C',str(root),*args],stderr=subprocess.DEVNULL,text=True).strip()
        git('init','-q');git('config','user.name','MID Fixture');git('config','user.email','fixture@example.invalid')
        file=root/'tools/ruc/d2-data-approval-policy.json';file.parent.mkdir(parents=True)
        file.write_text('{"mode":"legacy-v1"}');git('add','.');git('commit','-qm','original')
        commit=git('rev-parse','HEAD');tree=git('rev-parse','HEAD^{tree}')
        def get(path):
            if path==f'repos/{MID}/branches/mid-stable':return {'name':'mid-stable','protected':True,'commit':{'sha':E}}
            if path==f'repos/{MID}/git/commits/{E}':return {'sha':E,'tree':{'sha':'f'*40}}
            if path==f'repos/{MID}/git/commits/{commit}':return {'sha':commit,'tree':{'sha':tree}}
            if path==f'repos/{MID}/compare/{commit}...{E}':return {'status':'ahead','base_commit':{'sha':commit},'merge_base_commit':{'sha':commit},'ahead_by':1,'behind_by':0}
            self.fail(path)
        self.assertEqual(verify_checkout(commit,get,root),ScienceSource(commit,tree))
        file.write_text('{"mode":"data-oidc-v1"}')
        with self.assertRaisesRegex(ValueError,'policy bytes changed'):verify_checkout(commit,get,root)

    def test_exact_protected_data_producer_workflow_and_no_arbitrary_mode(self):
        from d2_authority_consumer import verify_job,PRODUCER
        env={'GITHUB_ACTIONS':'true','GITHUB_REPOSITORY':DATA,'GITHUB_REPOSITORY_ID':str(DATA_ID),'GITHUB_REF':'refs/heads/main','GITHUB_REF_PROTECTED':'true','GITHUB_EVENT_NAME':'schedule','GITHUB_WORKFLOW_REF':PRODUCER,'GITHUB_SHA':D,'GITHUB_WORKFLOW_SHA':D}
        self.assertEqual(verify_job(env,self.get()),D)
        for patch_fields in [{'GITHUB_REPOSITORY':MID},{'GITHUB_REF':'refs/heads/feature'},{'GITHUB_EVENT_NAME':'pull_request'},{'GITHUB_WORKFLOW_SHA':E},{'GITHUB_WORKFLOW_REF':'other'}]:
            with self.assertRaises(ValueError):verify_job({**env,**patch_fields},self.get())
        with self.assertRaises(ValueError):verify_job(env,self.get(data_head=E))


if __name__ == '__main__':
    unittest.main()
