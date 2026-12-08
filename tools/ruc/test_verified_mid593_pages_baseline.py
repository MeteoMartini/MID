"""Adversarial replay of selected real native REST fields; not a live receipt."""
import json
import unittest
from copy import deepcopy
from pathlib import Path
from verified_mid593_pages_baseline import RUN, STABLE, SOURCE, WORKFLOW, BLOB, PAGE, FINAL, CATALOG
from resolve_fast_pages_base import resolve_installer_pages

class PinnedPublishedBaselineTest(unittest.TestCase):
    def setUp(self):
        f=json.loads((Path(__file__).parent/'fixtures/mid593-published-baseline.json').read_text())
        self.original=f['original'];self.current=f['current']
        job=next(j for j in self.original['jobs'] if j['name']==PAGE)
        self.data={
            'git/ref/heads/main':{'object':{'sha':STABLE}},
            'git/ref/heads/mid-stable':{'object':{'sha':STABLE}},
            'git/commits/'+STABLE:{'sha':STABLE,'message':'Install MID v0.9.85.593','parents':[{'sha':SOURCE}]},
            'commits/'+STABLE:f['commit'],
            'deployments?environment=github-pages&per_page=30':[{'id':1,'environment':'github-pages','sha':SOURCE}],
            'deployments/1/statuses?per_page=1':[{'state':'success','log_url':f'https://github.com/MeteoMartini/MID/actions/runs/{RUN}/job/147826191605'}],
            f'actions/runs/{RUN}':f['run'],f'actions/jobs/147826191605':job,
            f'actions/runs/{RUN}/attempts/3/jobs?per_page=100':self.original,
            f'actions/runs/{RUN}/jobs?per_page=100':self.current,
            f'contents/{WORKFLOW}?ref={SOURCE}':{'sha':BLOB},
            'git/ref/tags/v0.9.85.593':f['tag'],'releases/tags/v0.9.85.593':f['release'],
            f'actions/runs/{RUN}/artifacts?per_page=100':{'total_count':1,'artifacts':[{'id':99,'name':f'github-pages-{RUN}-3','digest':'sha256:'+'c'*64,'expired':False}]},
        }
    def resolve(self,proof=lambda _:True):
        return resolve_installer_pages(STABLE,lambda p:deepcopy(self.data[p]),verify_historical=proof)
    def named(self,inv,name):
        return next(j for j in inv['jobs'] if j['name']==name)
    def test_native_pinned_history_requires_archive_and_public_proof_without_greenwashing(self):
        seen=[]
        result=self.resolve(lambda i:seen.append(i) or True)
        self.assertEqual(len(seen),1);self.assertEqual(result['source_sha'],SOURCE)
        self.assertEqual(result['stable_sha'],STABLE);self.assertEqual(result['artifact_id'],99)
        self.assertEqual(self.data[f'actions/runs/{RUN}']['conclusion'],'failure')
        self.assertEqual(self.named(self.original,FINAL)['conclusion'],'failure')
    def test_original_guard_rejects_this_native_case_without_the_pinned_receipt(self):
        from unittest.mock import patch
        with patch('resolve_fast_pages_base.verified_mid593_baseline',return_value=None):
            with self.assertRaisesRegex(ValueError,'untrusted historical Pages attempt'):
                self.resolve()
    def test_public_proof_is_mandatory(self):
        with self.assertRaises(ValueError):self.resolve(lambda _:False)
        with self.assertRaises(ValueError):resolve_installer_pages(STABLE,lambda p:deepcopy(self.data[p]))
    def test_every_product_gate_and_signature_consumer_must_be_original_attempt3_success(self):
        names=['Release-Core, Build, Audit und iOS prüfen','Installer-Build unabhängig prüfen und signieren',
               *(f'Release-Core-Regression · core-{n}/4' for n in range(1,5)),
               *(f'Release-Heavy · {n}' for n in ['heavy-browser-state ·','heavy-native-map ·','heavy-mountain-visual ·','heavy-unified-map · 1/3','heavy-unified-map · 2/3','heavy-unified-map · 3/3'])]
        for name in names:
            with self.subTest(name=name):
                self.setUp();self.named(self.original,name)['conclusion']='failure'
                with self.assertRaises(ValueError):self.resolve()
        for name in names[2:]:
            with self.subTest(consumer=name):
                self.setUp();j=self.named(self.original,name)
                j['steps']=[s for s in j['steps'] if s['name']!='Unveränderliche Consumerquittung übertragen']
                with self.assertRaises(ValueError):self.resolve()
    def test_all_scope_anchors_are_exact(self):
        cases=[(f'actions/runs/{RUN}','id',RUN+1),(f'actions/runs/{RUN}','run_attempt',5),
               (f'actions/runs/{RUN}','event','push'),(f'actions/runs/{RUN}','head_sha','f'*40),
               (f'actions/jobs/147826191605','id',147826191606),
               (f'actions/jobs/147826191605','run_attempt',2),
               ('releases/tags/v0.9.85.593','target_commitish','f'*40),
               ('releases/tags/v0.9.85.593','id',1),
               (f'contents/{WORKFLOW}?ref={SOURCE}','sha','f'*40)]
        for path,key,value in cases:
            with self.subTest(path=path,key=key):
                self.setUp();self.data[path][key]=value
                with self.assertRaises((ValueError,KeyError)):self.resolve()
    def test_missing_duplicate_foreign_and_other_attempt_jobs_are_rejected(self):
        for attempt in [3,4]:
            for mode in ['missing','duplicate','foreign','attempt','unknown']:
                with self.subTest(attempt=attempt,mode=mode):
                    self.setUp();d=self.original if attempt==3 else self.current
                    if mode=='missing':d['jobs'].pop();d['total_count']-=1
                    if mode=='duplicate':d['jobs'][1]['id']=d['jobs'][0]['id']
                    if mode=='foreign':d['jobs'][1]['head_sha']='f'*40
                    if mode=='attempt':d['jobs'][1]['run_attempt']=attempt+1
                    if mode=='unknown':d['jobs'][1]['name']='unverified'
                    with self.assertRaises(ValueError):self.resolve()
    def test_finalizer_and_catalogue_are_independent_successful_bound_native_jobs(self):
        for name in [FINAL,CATALOG]:
            for mode in ['failure','id','steps']:
                with self.subTest(name=name,mode=mode):
                    self.setUp();job=self.named(self.current,name)
                    if mode=='failure':job['conclusion']='failure'
                    if mode=='id':job['id']+=1
                    if mode=='steps':job['steps']=[]
                    with self.assertRaises(ValueError):self.resolve()
    def test_receipts_are_reread_after_actual_public_proof(self):
        def proof(_):
            self.named(self.current,CATALOG)['conclusion']='failure';return True
        with self.assertRaisesRegex(ValueError,'pinned published baseline evidence changed'):
            self.resolve(proof)
    def test_unknown_second_pages_success_or_corrupted_archive_cannot_be_admitted(self):
        self.named(self.original,'MID auf GitHub Pages veröffentlichen · Versuch 2')['conclusion']='success'
        with self.assertRaises(ValueError):self.resolve()
        self.setUp();self.data[f'actions/runs/{RUN}/artifacts?per_page=100']['artifacts'][0]['expired']=True
        with self.assertRaises(ValueError):self.resolve()

if __name__=='__main__':unittest.main()
