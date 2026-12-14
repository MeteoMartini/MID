import copy,unittest,re
from pathlib import Path
from independent_pages_base import resolve,REPO
class OriginalDataBaseTests(unittest.TestCase):
 def setUp(self):
  run={'id':7,'path':'.github/workflows/publish.yml','head_branch':'main','head_sha':'a'*40,'run_attempt':1,'status':'completed','repository':{'full_name':REPO},'head_repository':{'full_name':REPO}}
  steps=[{'name':n,'conclusion':'success'} for n in ['Stage immutable snapshots and legacy-compatible atomic pointer','Fence data publication against promoted decoder changes','Run actions/deploy-pages@pinned']]
  self.data={'actions/runs?event=workflow_dispatch&per_page=100':{'workflow_runs':[run],'total_count':500},'actions/runs/7':run,'actions/runs/7/attempts/1/jobs?per_page=100':{'total_count':1,'jobs':[{'name':'data','run_id':7,'run_attempt':1,'head_sha':'a'*40,'steps':steps}]},'actions/runs/7/artifacts?per_page=100':{'total_count':1,'artifacts':[{'name':'mid-data-pages-7-1','id':8,'expired':False,'digest':'sha256:'+'b'*64,'size_in_bytes':123,'workflow_run':{'id':7}}]}}
 def test_exact_original_deploy_resolves_from_bounded_candidates_without_inventing_absence(self):self.assertEqual(resolve(self.data.__getitem__)['artifact_id'],8)
 def test_own_pending_publisher_is_excluded_and_cannot_hide_actual_original(self):
  own={**self.data['actions/runs/7'],'id':9,'status':'in_progress'};self.data['actions/runs?event=workflow_dispatch&per_page=100']['workflow_runs'].insert(0,own)
  self.assertEqual(resolve(self.data.__getitem__,exclude_run_id=9)['run_id'],7)
 def test_explicit_run_is_exact_and_cannot_replay_own_unfinished_job(self):
  self.data['actions/runs?event=workflow_dispatch&per_page=100']['workflow_runs']=[]
  self.assertEqual(resolve(self.data.__getitem__,run_id=7)['run_id'],7)
  self.data['actions/runs/7']['status']='in_progress'
  with self.assertRaisesRegex(ValueError,'no original'):resolve(self.data.__getitem__,run_id=7)
  with self.assertRaises(ValueError):resolve(self.data.__getitem__,run_id=7,exclude_run_id=7)
 def test_foreign_publisher_missing_gate_wrong_attempt_bad_artifact_and_incomplete_job_inventory_fail_closed(self):
  original=copy.deepcopy(self.data)
  for change in [lambda d:d['actions/runs/7']['head_repository'].update(full_name='foreign/repo'),lambda d:d['actions/runs/7/attempts/1/jobs?per_page=100']['jobs'][0]['steps'][0].update(conclusion='failure'),lambda d:d['actions/runs/7/attempts/1/jobs?per_page=100']['jobs'][0].update(run_attempt=2),lambda d:d['actions/runs/7/artifacts?per_page=100']['artifacts'][0].update(expired=True),lambda d:d['actions/runs/7/attempts/1/jobs?per_page=100'].update(total_count=2)]:
   d=copy.deepcopy(original);change(d)
   with self.assertRaises(ValueError):resolve(d.__getitem__,run_id=7)
 def test_failed_newer_deployment_is_not_a_baseline_and_cannot_hide_actual_qualified_original(self):
  failed=copy.deepcopy(self.data['actions/runs/7']);failed['id']=9
  self.data['actions/runs?event=workflow_dispatch&per_page=100']['workflow_runs'].insert(0,failed)
  jobs=copy.deepcopy(self.data['actions/runs/7/attempts/1/jobs?per_page=100']);jobs['jobs'][0]['run_id']=9;jobs['jobs'][0]['steps'][-1]['conclusion']='failure'
  self.data['actions/runs/9/attempts/1/jobs?per_page=100']=jobs
  self.assertEqual(resolve(self.data.__getitem__)['run_id'],7)
  self.data['actions/runs/9']=failed
  with self.assertRaisesRegex(ValueError,'data deploy failed'):resolve(self.data.__getitem__,run_id=9)
 def test_no_successful_original_after_failed_deploy_stays_hold_and_unknown_step_is_not_skipped(self):
  for state in ('failure','cancelled','timed_out',None):
   d=copy.deepcopy(self.data);d['actions/runs/7/attempts/1/jobs?per_page=100']['jobs'][0]['steps'][-1]['conclusion']=state
   with self.assertRaises(ValueError):resolve(d.__getitem__)
 def test_original_pages_archive_retention_matches_two_day_rollback_contract(self):
  workflow=(Path(__file__).resolve().parents[1]/'.github/workflows/publish.yml').read_text()
  blocks=re.findall(r'(?ms)^      - uses: actions/upload-pages-artifact@[^\n]+\n(.*?)(?=^      - |\Z)',workflow)
  self.assertEqual(len(blocks),1)
  self.assertRegex(blocks[0],r'(?m)^          retention-days: 2$')
 def test_authorization_and_transport_failure_are_never_missing_baseline(self):
  def api(p):raise PermissionError('synthetic 403')
  with self.assertRaises(PermissionError):resolve(api)
if __name__=='__main__':unittest.main()
