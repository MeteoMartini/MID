"""Only admit already separately release-qualified DWD native full-region data.

Never promotes a pilot index; every field + source transport must explicitly
have productionApproved=true from a different SHA-bound original source gate.
Atomic staging is handled by prepare_ruc_pages; this file only verifies/copies
into its pre-existing temporary output, with the canonical Pages budget.
"""
from __future__ import annotations
import gzip,hashlib,json,math,re,shutil
from datetime import datetime,timedelta,timezone
from pathlib import Path
KINDS=('temperature','pressure','wind','gust','cloud','thetae','sigwx','precipitation')
LEADS=(1,2,3,4,5,6,12,24,48)
UNITS=dict(zip(KINDS,('°C','hPa','km/h','km/h','%','K','WMO','mm/1 h')))
DIGEST=re.compile(r'[a-f0-9]{64}')
BOUNDS={'temperature':(-100,70),'pressure':(800,1100),'wind':(0,600),
 'gust':(0,600),'cloud':(0,100.01),'thetae':(150,500),
 'sigwx':(0,99),'precipitation':(0,6500)}
def qualified_axis(values):
 if (not isinstance(values,list) or not 3<=len(values)<=1600
     or not all(type(v) in (float,int) and math.isfinite(v) for v in values)):
  raise ValueError('Native full-domain axis invalid')
 step=values[1]-values[0]
 if not .024<step<.026 or any(abs(v-values[0]-i*step)>1e-4 for i,v in enumerate(values)):
  raise ValueError('Original native DWD grid spacing/ordering invalid')
 return tuple(values)
def field_admission(field,kind,grid):
 lats,lons=qualified_axis(field.get('lats')),qualified_axis(field.get('lons'))
 if (not lats[0]<47 or not lats[-1]>55.2 or not lons[0]<5.5 or not lons[-1]>15.6):
  raise ValueError('DWD full-domain source replaced by Germany crop')
 if grid is not None and grid!=(lats,lons):
  raise ValueError('Original DWD full-area grid/coordinate ordering drift')
 values=field['values']
 if len(values)!=len(lats)*len(lons):
  raise ValueError('Original full-domain field pixel geometry mismatch')
 good=0;missing=0;low,high=BOUNDS[kind]
 for value in values:
  if value is None:missing+=1;continue
  if (type(value) is not int or value<low*10-1e-6 or value>high*10+1e-6
      or kind=='sigwx' and value%10!=0):
   raise ValueError('Original DWD extreme/source pixel outside physical contract')
  good+=1
 if not good:raise ValueError('Entire native DWD source missing')
 uncertainty=field.get('negativePackingUncertainNoDataCells')
 if (type(uncertainty) is not int or uncertainty<0
     or uncertainty>min(missing,int(542040*.15))
     or kind!='precipitation' and uncertainty!=0):
  raise ValueError('Native original packing uncertainty not explicit NoData')
 return (lats,lons)
def parse_native_utc_valid_time(value):
 """Native DWD forecast validity must carry an explicit UTC offset."""
 try:
  timestamp=datetime.fromisoformat(value)
 except (TypeError,ValueError) as exc:
  raise ValueError('Original DWD native valid time must be explicit UTC') from exc
 if timestamp.tzinfo is None or timestamp.utcoffset()!=timedelta(0):
  raise ValueError('Original DWD native valid time must be explicit UTC')
 return timestamp

def sha(p:Path):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for c in iter(lambda:f.read(1024*1024),b''):h.update(c)
 return h.hexdigest()
def require_detached_native_approval(index_file:Path, source_inventory:str,
                                     trusted_index_sha256:str|None=None,
                                     trusted_inventory_sha256:str|None=None):
 """Separate release-gate evidence: neither digest may originate in the candidate sidecar.

 This is a deliberately strict interface, NOT an attestation verifier. A trusted
 release actor must independently verify the original DWD run, approved workflow
 identity, artifact digest and source inventory before providing both digests.
 Merely copying hashes from the candidate itself is not a security proof.
 """
 import hmac
 if (not isinstance(trusted_index_sha256,str) or not DIGEST.fullmatch(trusted_index_sha256)
     or not isinstance(trusted_inventory_sha256,str) or not DIGEST.fullmatch(trusted_inventory_sha256)):
  raise ValueError('Independent release-gate D2 source approval absent; cannot promote candidate flags')
 if (not hmac.compare_digest(sha(index_file),trusted_index_sha256)
     or not hmac.compare_digest(source_inventory,trusted_inventory_sha256)):
  raise ValueError('Native D2 index or original source inventory differs from detached release-gate evidence')

def copy_signed_native_index(index_file:Path,out:Path,key:str,expected_hash:str,expected_bytes:int)->dict:
 """Publish the actual signed lookup manifest as a verified immutable Pages object.

 This helper does not grant D2 release: admit() must finish the independent
 signed original-DWD source gate before calling it.
 """
 if (not isinstance(key,str) or not key.endswith('/index.json')
     or Path(key).is_absolute() or '..' in Path(key).parts or '\\' in key):
  raise ValueError('Unsafe signed native DWD Pages index key')
 if (not isinstance(expected_hash,str) or not DIGEST.fullmatch(expected_hash)
     or type(expected_bytes) is not int or not 0<expected_bytes<=3_000_000):
  raise ValueError('Invalid trusted signed D2 index size or digest')
 if (index_file.is_symlink() or not index_file.is_file()
     or index_file.stat().st_size!=expected_bytes or sha(index_file)!=expected_hash):
  raise ValueError('Signed DWD index bytes differ from attested source')
 destination=out/key
 if (destination.exists() or destination.is_symlink()
     or not destination.resolve().is_relative_to(out.resolve())):
  raise ValueError('Immutable signed DWD index target collision or escape')
 destination.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(index_file,destination)
 if destination.stat().st_size!=expected_bytes or sha(destination)!=expected_hash:
  raise ValueError('Signed native D2 index changed during Pages materialization')
 return {'key':key,'bytes':expected_bytes,'sha256':expected_hash}

def verify_native_source_signature(index_file:Path,trusted_release_sha:str|None,trusted_index_sha256:str|None,independent_d2=None):
 """Fixed signer dispatch; explicit independent context cannot fall back."""
 if independent_d2 is None:
  from d2_release_attestation import verify_signed_release_index
  signed_hash=verify_signed_release_index(index_file,trusted_release_sha)
 else:
  from d2_data_authority import DataD2Admission
  if (not isinstance(independent_d2,DataD2Admission)
      or independent_d2.authority.science.commit!=trusted_release_sha):
   raise ValueError('Independent D2 context does not bind original science source')
  signed_hash=independent_d2.verify_original(index_file,trusted_index_sha256)
 if signed_hash!=trusted_index_sha256:
  raise ValueError('Cryptographically approved D2 index differs from detached SHA')
 return signed_hash

def admit(root:Path,out:Path,run_slug:str,existing_objects:list[dict],budget:int=900_000_000,*,trusted_index_sha256:str|None=None,trusted_inventory_sha256:str|None=None,trusted_release_sha:str|None=None,independent_d2=None):
 root=root.resolve(strict=True);out=out.resolve(strict=True)
 source=root/'model-fields-native';index_file=source/'index.json'
 if not index_file.is_file():return None
 index=json.loads(index_file.read_bytes())
 if (index.get('schema')!='mid.icon-d2.native-fields.v2'
     or index.get('productionApproved') is not True
     or index.get('modelId')!='icon-d2'
     or index.get('sampling')!='nearest-native-cell'
     or index.get('nativePoints')!=542040
     or not isinstance(index.get('sourceInventorySha256'),str)
     or not DIGEST.fullmatch(index['sourceInventorySha256'])):
  raise ValueError('Only SHA-qualified, already approved native D2 source can enter Pages')
 run_time=datetime.fromisoformat(index.get('run',''))
 if run_time.tzinfo is None or run_time.utcoffset()!=timedelta(0):
  raise ValueError('Original D2 model run must be timestamped UTC')
 products=index.get('products')
 if not isinstance(products,dict) or set(products)!=set(KINDS):
  raise ValueError('Native original D2 eight-kind matrix incomplete')
 # Validate the complete offered lead matrix BEFORE touching source frame bytes.
 # A malformed later product must not be hidden by an earlier missing file.
 for kind in KINDS:
  product=products[kind]
  frames=product.get('frames') if isinstance(product,dict) else None
  if not isinstance(frames,list) or len(frames)!=9:
   raise ValueError('DWD native original nine hours missing')
  hours=[f.get('hour') for f in frames if isinstance(f,dict)]
  if len(hours)!=9 or set(hours)!=set(LEADS) or len(set(hours))!=9:
   raise ValueError('Duplicated or unknown DWD native forecast lead')
 entries=[(index_file,'index.json')];size=index_file.stat().st_size;grid=None
 for kind in KINDS:
  product=products[kind]
  if not isinstance(product,dict) or product.get('unit')!=UNITS[kind]:
   raise ValueError('DWD native product units invalid')
  frames=product.get('frames')
  if not isinstance(frames,list) or len(frames)!=9:
   raise ValueError('DWD native original nine hours missing')
  hours=set()
  for frame in frames:
   if not isinstance(frame,dict) or frame.get('hour') not in LEADS or frame['hour'] in hours:
    raise ValueError('Duplicated or unknown DWD native forecast lead')
   h=frame['hour'];hours.add(h)
   name=f'{kind}-{h:03d}.bin';file=source/name
   if(frame.get('file')!=name or frame.get('encoding')!='gzip-json'
       or frame.get('intervalHours')!=(1 if kind=='precipitation' else 0)
       or not isinstance(frame.get('sha256'),str) or not DIGEST.fullmatch(frame['sha256'])
       or not isinstance(frame.get('bytes'),int) or not 1<=frame['bytes']<=12_000_000
       or not isinstance(frame.get('decodedBytes'),int) or not 1<=frame['decodedBytes']<=12_000_000
       or not file.is_file() or file.stat().st_size!=frame['bytes'] or sha(file)!=frame['sha256']):
    raise ValueError('Native DWD field missing, untrusted or not SHA-bound')
   # Check payload bytes, not just the index: a manifest must not promote a pilot.
   if not file.resolve(strict=True).is_relative_to(source.resolve(strict=True)):
    raise ValueError('Native D2 input escapes immutable candidate directory')
   with gzip.open(file,'rb') as zipped:
    actual=zipped.read(frame['decodedBytes']+1)
   if len(actual)!=frame['decodedBytes']:raise ValueError('Original DWD decoded bytes exceed verified budget')
   field=json.loads(actual)
   expected=(run_time+timedelta(hours=h)).timestamp()
   field_time=parse_native_utc_valid_time(field.get('time'))
   if(field.get('schema')!='mid.icon-d2.native-field.v2'
      or field.get('productionApproved') is not True
      or field.get('sourceInventorySha256')!=index['sourceInventorySha256']
      or field.get('nativePoints')!=542040 or field.get('modelId')!='icon-d2'
      or field.get('sampling')!='nearest-native-cell'
      or field.get('run')!=index['run'] or field.get('kind')!=kind
      or field.get('unit')!=UNITS[kind] or field.get('leadHours')!=h
      or field.get('scale')!=.1 or field_time.tzinfo is None
      or abs(field_time.timestamp()-expected)>1
      or not isinstance(field.get('values'),list)
      or not isinstance(field.get('isobars'),list)
      or not isinstance(field.get('centers'),list)):
    raise ValueError('Original DWD 72-field model/source provenance mismatch')
   grid=field_admission(field,kind,grid)
   if kind=='pressure' and not field['isobars']:
    raise ValueError('Native full-domain pressure isolines missing from released field')
   size+=frame['bytes'];entries.append((file,name))
  if hours!=set(LEADS):raise ValueError('Incomplete native DWD forecast axis')
 # A candidate can self-flip all 73 productionApproved flags and recompute
 # its own per-file hashes. A SHA-bound external original-source admission is
 # therefore mandatory BEFORE any index or frame is copied into Pages output.
 require_detached_native_approval(index_file,index['sourceInventorySha256'],
                                  trusted_index_sha256,trusted_inventory_sha256)
 # Detached SHA strings alone are not cryptographic provenance. Require a
 # verified SLSA signature by the independent protected original-DWD release
 # approval actor for exactly these bytes and the exact main release commit.
 verify_native_source_signature(index_file,trusted_release_sha,trusted_index_sha256,independent_d2)
 # The signed 73rd file is the lookup root for all 72 immutable D2 fields.
 # Publishing only the frames leaves nativeFields.key pointing to a 404.
 # Include that exact attested index in BOTH the physical site and canonical
 # SHA inventory; account for its bytes before any Pages admission.
 index_hash=sha(index_file)
 index_bytes=index_file.stat().st_size
 if not 0<index_bytes<=3_000_000:
  raise ValueError('Signed DWD native index exceeds bounded manifest size')
 total_native_bytes=size  # entries already includes the signed index once
 if total_native_bytes>=350_000_000:
  raise ValueError('Original D2 map candidate exceeds standalone 350MB budget')
 if total_native_bytes+sum(obj['bytes'] for obj in existing_objects)+1_000_000>=budget:
  raise ValueError('Complete native D2 map conflicts with 900MB RUC/Pages budget')
 prefix=f'runs/{run_slug}__fields_native_{index_hash[:16]}/model-fields-native/'
 output=[]
 key=prefix+'index.json'
 for file,name in entries:
  if name=='index.json':
   # Preserve exactly one signed root index; it was already present in entries.
   output.append(copy_signed_native_index(index_file,out,key,index_hash,index_bytes))
   continue
  object_key=prefix+name;destination=out/object_key
  if destination.exists():raise ValueError('Immutable DWD native target collision')
  destination.parent.mkdir(parents=True,exist_ok=True)
  shutil.copy2(file,destination)
  if destination.stat().st_size!=file.stat().st_size or sha(destination)!=sha(file):
   raise ValueError('Native DWD copied field differs from signed input')
  output.append({'key':object_key,'bytes':destination.stat().st_size,'sha256':sha(destination)})
 if (len(output)!=73 or len([row for row in output if row['key']==key])!=1
     or sum(row['bytes'] for row in output)!=total_native_bytes):
  raise ValueError('Signed DWD native 73-object index/physical byte accounting drift')
 existing_objects.extend(output)
 return {'key':key,'schema':index['schema'],'run':index['run'],
         'sourceInventorySha256':index['sourceInventorySha256'],'productionApproved':True,
         'indexSha256':index_hash,'indexBytes':index_bytes,
         'nativePoints':542040,'frameCount':72,'bytes':total_native_bytes}
