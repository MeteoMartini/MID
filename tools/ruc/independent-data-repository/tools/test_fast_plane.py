import copy,gzip,json,tempfile,unittest,datetime as dt
from pathlib import Path
from data_plane import digest,packed
from fast_plane import fast_objects,verify_fast_bytes,bind_fast,verify_public_fast,rollback_identity
class FastTransportTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup);self.root=Path(self.temp.name)
  self.meta={'schema':'mid.ruc.fast-paged-shadow.v1','run':'2026-12-13T16:00','epsAvailable':False,'storageCodec':'gzip-or-raw-v1','objects':{}}
  for i,name in enumerate(['lookup.bin','deterministic.bin','rapid-5m.bin','rapid-15m.bin']):
   raw=b'\xff\xff\x00\x00'*32;stored=gzip.compress(raw,mtime=0) if i%2 else raw
   key='fast/pages/20261213T1600/'+name.removesuffix('.bin')+'/0000'+('.gzip' if i%2 else '')+'.bin'
   p=self.root/key;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(stored)
   part={'key':key,'bytes':len(raw),'sha256':digest(raw)}
   if i%2:part.update(encoding='gzip',storedBytes=len(stored),storedSha256=digest(stored))
   self.meta['objects'][name]={'parts':[part],'sourceSha256':digest(raw),'bytesPerCell':4,'cellCount':32}
  (self.root/'fast/paged-shadow.json').write_bytes(packed(self.meta));(self.root/'snapshots').mkdir()
  (self.root/'latest.json').write_bytes(packed({'snapshot':{'sha256':'a'*64}}))
  (self.root/'fast/publisher-proof.v3.json').write_bytes(b'transport-only-not-a-signature')
 def test_exact_gzip_raw_and_missing_zero_bytes_recompose(self):self.assertEqual(len(verify_fast_bytes(self.root,self.meta)),4)
 def test_missing_corrupt_wrong_whole_hash_and_symlink_are_rejected(self):
  f=self.root/fast_objects(self.meta)[0]['key'];original=f.read_bytes()
  for kind in ['missing','byte','symlink']:
   if f.exists() or f.is_symlink():f.unlink()
   if kind=='byte':f.write_bytes(original+b'x')
   if kind=='symlink':f.symlink_to(self.root/'latest.json')
   with self.assertRaises((ValueError,FileNotFoundError)):verify_fast_bytes(self.root,self.meta)
  f.unlink();f.write_bytes(original);bad=copy.deepcopy(self.meta);bad['objects']['lookup.bin']['sourceSha256']='a'*64
  with self.assertRaisesRegex(ValueError,'whole-object'):verify_fast_bytes(self.root,bad)
 def test_foreign_paths_bad_sizes_unknown_fields_or_ensemble_never_pass(self):
  for change in [lambda m:m.update(epsAvailable=True),lambda m:m['objects'].pop('lookup.bin'),lambda m:m['objects']['lookup.bin']['parts'][0].update(key='../private'),lambda m:m['objects']['lookup.bin']['parts'][0].update(bytes=1000001)]:
   bad=copy.deepcopy(self.meta);change(bad)
   with self.assertRaises(ValueError):fast_objects(bad)
 def test_binding_preserves_full_identity_and_public_verifier_checks_original_bytes(self):
  before=(self.root/'latest.json').read_bytes();report=bind_fast(self.root,expected_full_pointer=before);p=json.loads((self.root/'latest.json').read_bytes())
  self.assertEqual(p['snapshot'],json.loads(before)['snapshot']);self.assertEqual(report['fastObjects'],4)
  fetch=lambda key,limit:(self.root/key).read_bytes()
  self.assertEqual(verify_public_fast(p,fetch)['fastObjects'],4)
  (self.root/fast_objects(self.meta)[0]['key']).write_bytes(b'changed')
  with self.assertRaisesRegex(ValueError,'public original'):verify_public_fast(p,fetch)
 def test_fast_never_authorizes_replacing_full_snapshot(self):
  with self.assertRaisesRegex(ValueError,'Full snapshot changed'):bind_fast(self.root,expected_full_pointer=packed({'snapshot':{'sha256':'b'*64}}))
 def test_immutable_manifest_and_proof_cannot_be_substituted(self):
  bind_fast(self.root);p=json.loads((self.root/'latest.json').read_bytes());fetch=lambda key,limit:(self.root/key).read_bytes()
  for key in ['fast/publisher-proof.v3.json',p['fastSnapshot']['key']]:
   f=self.root/key;old=f.read_bytes();f.write_bytes(b'corrupt')
   with self.assertRaises(ValueError):verify_public_fast(p,fetch)
   f.write_bytes(old)
class FastRollbackTests(unittest.TestCase):
 def setUp(self):
  self.current={'snapshot':{'sha256':'a'*64},'fastSnapshot':{'sha256':'b'*64,'run':'2026-12-13T16:00'}}
  self.desired=packed({'run':'2026-12-13T15:00'});self.now=dt.datetime(2026,12,13,17,tzinfo=dt.timezone.utc)
 def test_exact_expected_full_and_fast_identities_admit_previous_fresh_original(self):
  self.assertEqual(rollback_identity(self.current,self.desired,'a'*64,'b'*64,now=self.now)['desiredFastSha256'],digest(self.desired))
 def test_drift_missing_identity_forward_selection_same_identity_and_bad_clock_fail_closed(self):
  for full,fast,desired,now in [('c'*64,'b'*64,self.desired,self.now),('a'*64,None,self.desired,self.now),('a'*64,'b'*64,packed({'run':'2026-12-13T17:00'}),self.now),('a'*64,'b'*64,packed({'run':'2026-12-13T12:00'}),self.now),('a'*64,'b'*64,self.desired,self.now.replace(tzinfo=None))]:
   with self.assertRaises(ValueError):rollback_identity(self.current,desired,full,fast,now=now)
  same=copy.deepcopy(self.current);same['fastSnapshot']['sha256']=digest(self.desired)
  with self.assertRaises(ValueError):rollback_identity(same,self.desired,'a'*64,digest(self.desired),now=self.now)
 def test_four_hour_native_boundary_is_not_extended_by_new_issuance(self):
  at=self.now.replace(hour=19);rollback_identity(self.current,self.desired,'a'*64,'b'*64,now=at)
  with self.assertRaises(ValueError):rollback_identity(self.current,self.desired,'a'*64,'b'*64,now=at+dt.timedelta(seconds=1))
if __name__=='__main__':unittest.main()
