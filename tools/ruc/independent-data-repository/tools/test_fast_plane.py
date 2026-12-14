import copy,gzip,json,tempfile,unittest,datetime as dt
from pathlib import Path
from data_plane import digest,packed
from fast_plane import fast_objects,verify_fast_bytes,bind_fast,verify_public_fast,rollback_identity
class FastTransportTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup);self.root=Path(self.temp.name)
  stamp=dt.datetime(2026,12,13,16,tzinfo=dt.timezone.utc)
  fields=(('temperature_2m','°C',.01),('dew_point_2m','°C',.01),('relative_humidity_2m','%',.1),('pressure_msl','hPa',.1),('wind_speed_10m','kn',.01),('wind_direction_10m','°',.1),('wind_gusts_10m','kn',.01),('precipitation','mm',.01),('cloud_cover','%',.1),('cloud_cover_low','%',.1),('cape','J/kg',.1),('convective_inhibition','J/kg',.1))
  self.meta={'schema':'mid.ruc.fast-paged-shadow.v1','run':'2026-12-13T16:00','epsAvailable':False,'storageCodec':'gzip-or-raw-v1','nativePoints':542040,'chunkCells':512,'productionEnabled':False,'publicationAuthorized':False,'realtimeConsumerEnabled':False,'sourceSchema':'mid.ruc.fast-shadow-pointer.v1','sourceManifestSha256':'a'*64,'sourceGribSha256':'b'*64,'sourceNativeBytes':253804736,'grid':{'nx':964,'ny':596,'nativePointCount':542040},'fields':[{'name':n,'unit':u,'scale':v,'offset':0} for n,u,v in fields],'timeAxes':{k:[(stamp+dt.timedelta(minutes=step*i)).strftime('%Y-%m-%dT%H:%M') for i in range(count)] for k,step,count in [('hourly',60,7),('rapid5',5,73),('rapid15',15,25)]},'objects':{}}
  import hashlib
  for i,(name,width) in enumerate({'lookup.bin':4,'deterministic.bin':168,'rapid-5m.bin':146,'rapid-15m.bin':150}.items()):
   cells=964*596 if name=='lookup.bin' else 542040;parts=[];whole=hashlib.sha256()
   for index,first in enumerate(range(0,cells,512)):
    count=min(512,cells-first);raw=(b'\xff\xff\x00\x00'*((count*width+3)//4))[:count*width];whole.update(raw)
    compressed=bool(i%2);stored=gzip.compress(raw,mtime=0) if compressed else raw
    key='fast/pages/20261213T1600/'+name.removesuffix('.bin')+f'/{index:04d}'+('.gzip' if compressed else '')+'.bin'
    p=self.root/key;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(stored)
    part={'key':key,'bytes':len(raw),'sha256':digest(raw),'firstCell':first,'cells':count}
    if compressed:part.update(encoding='gzip',storedBytes=len(stored),storedSha256=digest(stored))
    parts.append(part)
   self.meta['objects'][name]={'parts':parts,'sourceSha256':whole.hexdigest(),'bytesPerCell':width,'cellCount':cells}
  (self.root/'fast/paged-shadow.json').write_bytes(packed(self.meta));(self.root/'snapshots').mkdir()
  (self.root/'latest.json').write_bytes(packed({'snapshot':{'sha256':'a'*64}}))
  (self.root/'fast/publisher-proof.v3.json').write_bytes(b'transport-only-not-a-signature')
 def test_exact_gzip_raw_and_missing_zero_bytes_recompose(self):self.assertEqual(len(verify_fast_bytes(self.root,self.meta)),4300)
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
  self.assertEqual(p['snapshot'],json.loads(before)['snapshot']);self.assertEqual(report['fastObjects'],4300)
  fetch=lambda key,limit:(self.root/key).read_bytes()
  self.assertEqual(verify_public_fast(p,fetch)['fastObjects'],4300)
  rows=fast_objects(self.meta)
  for row in [next(r for r in rows if '.gzip.' not in r['key']),next(r for r in rows if '.gzip.' in r['key'])]:
   file=self.root/row['key'];original=file.read_bytes();file.write_bytes(b'changed')
   with self.assertRaisesRegex(ValueError,'public original'):verify_public_fast(p,fetch)
   file.write_bytes(original)

 def test_native_geometry_provenance_chunk_addresses_axes_and_codec_are_not_self_declared(self):
  mutations=[lambda m:m.update(nativePoints=1),lambda m:m.update(chunkCells=1024),lambda m:m.update(sourceNativeBytes=1),lambda m:m['grid'].update(nx=1),lambda m:m['fields'][0].update(unit='K'),lambda m:m['timeAxes']['hourly'].pop(),lambda m:m['objects']['lookup.bin'].update(bytesPerCell=8),lambda m:m['objects']['deterministic.bin'].update(cellCount=1),lambda m:m['objects']['lookup.bin']['parts'].pop(),lambda m:m['objects']['lookup.bin']['parts'][0].update(firstCell=1),lambda m:m['objects']['lookup.bin']['parts'][0].update(cells=1),lambda m:m['objects']['lookup.bin']['parts'][0].update(key='fast/pages/20261213T1600/lookup/0001.bin'),lambda m:m['objects']['deterministic.bin']['parts'][0].update(storedBytes=86016)]
  for mutation in mutations:
   bad=copy.deepcopy(self.meta);mutation(bad)
   with self.assertRaisesRegex(ValueError,'Fast'):fast_objects(bad)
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
  for full,fast,desired,now in [('c'*64,'b'*64,self.desired,self.now),('a'*64,None,self.desired,self.now),('a'*64,'b'*64,packed({'run':'2026-12-13T16:00'}),self.now),('a'*64,'b'*64,packed({'run':'2026-12-13T17:00'}),self.now),('a'*64,'b'*64,packed({'run':'2026-12-13T12:00'}),self.now),('a'*64,'b'*64,self.desired,self.now.replace(tzinfo=None))]:
   with self.assertRaises(ValueError):rollback_identity(self.current,desired,full,fast,now=now)
  same=copy.deepcopy(self.current);same['fastSnapshot']['sha256']=digest(self.desired)
  with self.assertRaises(ValueError):rollback_identity(same,self.desired,'a'*64,digest(self.desired),now=self.now)
 def test_four_hour_native_boundary_is_not_extended_by_new_issuance(self):
  at=self.now.replace(hour=19);rollback_identity(self.current,self.desired,'a'*64,'b'*64,now=at)
  with self.assertRaises(ValueError):rollback_identity(self.current,self.desired,'a'*64,'b'*64,now=at+dt.timedelta(seconds=1))
if __name__=='__main__':unittest.main()
