#!/usr/bin/env python3
"""Read-only DWD ICON-D2 native source collector for the full-domain pilot.

This inventories *original* germany_icosahedral products, never regular-grid
Germany subsets. Catalog presence is NOT an ecCodes/bitmap/field admission.
Only the separate SHA-pinned pilot_dwd_domain_inventory.py may inspect GRIB.
No MID manifest, Worker, Pages or production pointer is ever written.
"""
from __future__ import annotations
import argparse, hashlib, json, re
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote
from dwd_icon_d2_v1_catalog import V1_ROOT, V1_LAYOUT, v1_directory, v1_listed_entry, validate_v1_entry

ROOT="https://opendata.dwd.de/weather/nwp/icon-d2/grib/"
FIELDS=("t_2m","pmsl","u_10m","v_10m","vmax_10m","clct","ww","t","relhum","tot_prec")
LEADS=(1,2,3,4,5,6,12,24,48)
# Original cumulative previous-hour references for offered +12, +24 and +48h.
# These are not extra displayed forecast times; absent sources must fail closed.
TOT_PREC_PREVIOUS=(11,23,47)
MAX_GRIB_BYTES=80_000_000
CYCLE_HOURS=3
SNOW_FIELDS=("h_snow","snow_gsp","snow_con")

def scope_fields(scope):
 if scope=="core":return FIELDS
 if scope=="snow":return SNOW_FIELDS
 raise ValueError("unqualified native catalog scope")

def field_leads(field):
 if field in ("clat","clon"):return (0,)
 if field in ("tot_prec","snow_gsp","snow_con"):return (0,*LEADS,*TOT_PREC_PREVIOUS)
 if field=="h_snow":return (0,*LEADS)
 if field in FIELDS:return LEADS
 raise ValueError("unqualified native field")

class Hrefs(HTMLParser):
 def __init__(self):
  super().__init__();self.links=[]
 def handle_starttag(self,tag,attrs):
  if tag=="a":
   self.links.extend(value for key,value in attrs if key=="href" and isinstance(value,str))

def parse_last_run(value):
 if not re.fullmatch(r"[0-9]{10}",value):raise ValueError("exact YYYYMMDDHH UTC required")
 try:dt=datetime.strptime(value,"%Y%m%d%H").replace(tzinfo=timezone.utc)
 except ValueError as exc:raise ValueError("invalid model cycle") from exc
 if dt.hour%CYCLE_HOURS:raise ValueError("D2 init must be 3h aligned")
 return dt

def cycles(last):
 dt=parse_last_run(last)
 return [(dt-timedelta(hours=3*i)).strftime("%Y%m%d%H") for i in (2,1,0)]

def select_name(links,field,stamp,lead):
 if field not in (*FIELDS,*SNOW_FIELDS) or not re.fullmatch(r"[0-9]{10}",stamp) or type(lead) is not int or lead not in field_leads(field):
  raise ValueError("unqualified native source request")
 prefix="icon-d2_germany_icosahedral_"
 pressure=field in ("t","relhum")
 stem="850_"+field if pressure else "2d_"+field
 level_kind="pressure-level" if pressure else "single-level"
 expected=prefix+level_kind+"_"+stamp+"_"+str(lead).zfill(3)+"_"+stem+".grib2.bz2"
 matches=[n for n in links if n==expected]
 if len(matches)!=1:raise ValueError("missing/duplicate original native D2 "+field+" "+stamp+" +"+str(lead))
 return expected

def select_coordinate(links,field,stamp):
 if field not in ("clat","clon"):raise ValueError("invalid native coordinate")
 # CLAT/CLON are time-invariant: their file date need NOT equal the current
 # forecast cycle. Binding is via the exact original source SHA plus the GRIB
 # UUID/numberOfGridUsed/numberOfGridInReference/numberOfPoints identity.
 parse_last_run(stamp)
 pattern=re.compile(r"^icon-d2_germany_icosahedral_time-invariant_([0-9]{10})_000_0_"+field+r"\.grib2\.bz2$")
 matches=[(name,pattern.fullmatch(name)) for name in links]
 matches=[(name,match) for name,match in matches if match is not None]
 if len(matches)!=1:raise ValueError("original native "+field+" not uniquely available for "+stamp)
 try:
  source_stamp=datetime.strptime(matches[0][1].group(1),"%Y%m%d%H").replace(tzinfo=timezone.utc)
 except ValueError as exc:raise ValueError("invalid original native coordinate date") from exc
 if source_stamp>parse_last_run(stamp):raise ValueError("native grid coordinate file from future cycle")
 return matches[0][0]

def catalogue(last,fetch_listing,scope="core"):
 planned=[];runs=cycles(last);fields=scope_fields(scope)
 for stamp in runs:
  for field in (*fields,"clat","clon"):
   url=ROOT+stamp[-2:]+"/"+field+"/"
   links=Hrefs();links.feed(fetch_listing(url))
   wanted=field_leads(field)
   for lead in wanted:
    name=select_coordinate(links.links,field,stamp) if field in ("clat","clon") else select_name(links.links,field,stamp,lead)
    planned.append({"model":"icon-d2","run":stamp+"00","parameter":field,"leadHours":lead,
                    "sourceUrl":url+quote(name,safe="._-"),"file":name,"grid":"icosahedral",
                    "status":"catalog-only; GRIB not verified"})
 return {"schema":"mid.dwd.native-source-catalog.v1","productionApproved":False,
         "basis":"DWD original germany_icosahedral; no regular-grid fallback",
         "expectedRuns":runs,"requiredFields":list(fields),"offeredLeads":list(LEADS),"files":planned,
         **({"scope":"snow"} if scope=="snow" else {})}

def catalogue_v1(last,fetch_listing,scope="core"):
 """New official layout; catalogue presence never proves native grid or GRIB identity."""
 planned=[];runs=cycles(last);fields=scope_fields(scope)
 for stamp in runs:
  for field in (*fields,"clat","clon"):
   url=v1_directory(stamp,field)
   links=Hrefs();links.feed(fetch_listing(url))
   for lead in field_leads(field):
    item=v1_listed_entry(stamp,field,lead,links.links)
    item["status"]="catalog-only; GRIB not verified"
    planned.append(item)
 return {"schema":"mid.dwd.native-source-catalog.v1","productionApproved":False,
         "sourceLayout":V1_LAYOUT,"basis":"DWD official v1; native grid required and not yet verified",
         "expectedRuns":runs,"requiredFields":list(fields),"offeredLeads":list(LEADS),"files":planned,
         **({"scope":"snow"} if scope=="snow" else {})}

def read_listing(url,session):
 """Retry only transient official DWD directory GET timeouts, never changed data."""
 import requests,time
 if url.startswith(V1_ROOT):
  match=re.fullmatch(r"([A-Z0-9_]+)(?:/lvt1/100/lv1/85000)?/r/([0-9]{4})-([0-9]{2})-([0-9]{2})T([0-9]{2})%3A00/s/",url[len(V1_ROOT):])
  if not match or url!=v1_directory("".join(match.groups()[1:]),match.group(1).lower()):
   raise ValueError("Invalid official DWD v1 native directory")
 elif not url.startswith(ROOT) or not url.endswith("/"):
  raise ValueError("Only official DWD native directory URL allowed")
 for attempt in range(3):
  try:
   response=session.get(url,timeout=30,allow_redirects=False)
  except requests.Timeout:
   if attempt==2:raise
   time.sleep(attempt+1)
   continue
  try:
   if response.status_code!=200 or len(response.content)>4_000_000:
    raise ValueError(f"DWD original directory unavailable or over budget (HTTP {response.status_code}): {url}")
   return response.text
  finally:response.close()
 raise RuntimeError("Original DWD directory retry exhausted")

def map_two_at_a_time(items,worker):
 """Bound original-DWD QA I/O to two requests; preserve order and fail closed."""
 from concurrent.futures import ThreadPoolExecutor
 with ThreadPoolExecutor(max_workers=2) as pool:
  return list(pool.map(worker,items))

def download_native(item,destination,session):
 """Optional staging of immutable raw source bytes for separate ecCodes inventory."""
 if item.get("sourceLayout")==V1_LAYOUT:
  validate_v1_entry(item)
 elif item.get("sourceLayout") is not None or not item["sourceUrl"].startswith(ROOT) or not item["sourceUrl"].endswith("/"+quote(item["file"],safe="._-")):
  raise ValueError("invalid official DWD source address")
 name=item["file"];path=destination/name
 temp=destination/("."+name+".part")
 if path.exists() or path.is_symlink() or temp.exists() or temp.is_symlink():
  raise ValueError("immutable original file already exists")
 response=session.get(item["sourceUrl"],timeout=90,stream=True,allow_redirects=False)
 if response.status_code!=200:
  response.close()
  raise ValueError("native original unavailable: "+item["file"])
 size=0;digest=hashlib.sha256()
 try:
  with temp.open("xb") as target:
   for chunk in response.iter_content(chunk_size=1048576):
    if not chunk:continue
    size+=len(chunk)
    if size>MAX_GRIB_BYTES:raise ValueError("original file exceeds byte limit")
    digest.update(chunk);target.write(chunk)
  if size==0:raise ValueError("empty original file")
  if item.get("sourceLayout")==V1_LAYOUT:
   with temp.open("rb") as source:
    if source.read(4)!=b"GRIB":raise ValueError("DWD v1 original is not raw GRIB")
  temp.rename(path)
 finally:
  temp.unlink(missing_ok=True);response.close()
 return {"sha256":digest.hexdigest(),"bytes":size,"relativeFile":name,"status":"downloaded-unqualified"}

# DWD/WMO GRIB2 identities are rechecked from each immutable original file.
WMO={"t_2m":([0,0,0],"instant"),"pmsl":([0,3,1],"instant"),
 "u_10m":([0,2,2],"instant"),"v_10m":([0,2,3],"instant"),
 "vmax_10m":([0,2,22],"max"),"clct":([0,6,1],"instant"),
 "ww":([0,19,25],"instant"),"t":([0,0,0],"instant"),
 "relhum":([0,1,1],"instant"),"tot_prec":([0,1,52],"accum"),
 "h_snow":([0,1,11],"instant"),"snow_gsp":([0,1,56],"accum"),"snow_con":([0,1,55],"accum")}
def pin_original_inventory(catalog):
 if catalog.get("schema")!="mid.dwd.native-source-catalog.v1" or catalog.get("productionApproved") is not False:
  raise ValueError("not an original DWD pilot catalog")
 fields=scope_fields(catalog.get("scope","core"))
 if catalog.get("requiredFields")!=list(fields):raise ValueError("native catalog scope/fields mismatch")
 runs=catalog.get("expectedRuns",[])
 if len(runs)!=3 or runs!=cycles(runs[-1]):raise ValueError("not three consecutive native D2 cycles")
 layout=catalog.get("sourceLayout")
 if layout not in (None,V1_LAYOUT):raise ValueError("unknown source layout")
 bykey={};names=set()
 for item in catalog.get("files",[]):
  if item.get("sourceLayout")!=layout:raise ValueError("mixed source layouts")
  if layout is None and (str(item.get("file","")).startswith("icon-d2-v1-") or str(item.get("sourceUrl","")).startswith(V1_ROOT)):
   raise ValueError("D2 v1 source layout marker missing")
  if layout==V1_LAYOUT:
   validate_v1_entry(item)
   if item["file"] in names:raise ValueError("duplicate v1 local filename")
   names.add(item["file"])
  key=(item.get("run"),item.get("parameter"),item.get("leadHours"))
  if key in bykey:raise ValueError("duplicate native request")
  if not re.fullmatch("[a-f0-9]{64}",str(item.get("sha256"))) or not 0<int(item.get("bytes",0))<=MAX_GRIB_BYTES or item.get("status")!="downloaded-unqualified":
   raise ValueError("original file lacks SHA/bytes")
  if not isinstance(item.get("file"),str) or "/" in item["file"] or "\\" in item["file"]:
   raise ValueError("unsafe original filename")
  bykey[key]=item
 rows=[]
 for stamp in runs:
  run=stamp+"00";lat=bykey.get((run,"clat",0));lon=bykey.get((run,"clon",0))
  if not lat or not lon:raise ValueError("native CLAT/CLON missing")
  coordinates={"latitude":{"path":lat["file"],"sha256":lat["sha256"]},
               "longitude":{"path":lon["file"],"sha256":lon["sha256"]}}
  for field in fields:
   for lead in field_leads(field):
    item=bykey.get((run,field,lead))
    if not item:raise ValueError("native DWD parameter/lead missing")
    identity,step=WMO[field]
    rows.append({"model":"icon-d2","parameter":field,"run":stamp[:8]+"T"+stamp[8:]+"00",
                 "leadHours":lead,"path":item["file"],"sha256":item["sha256"],
                 "wmoParameter":identity,"stepType":step,"nativeCoordinates":coordinates})
    if layout==V1_LAYOUT:
     rows[-1].update(sourceLayout=V1_LAYOUT,sourceUrl=item["sourceUrl"],
                     coordinateSourceUrls={"latitude":lat["sourceUrl"],"longitude":lon["sourceUrl"]})
 if len(rows)+6!=len(bykey):raise ValueError("unknown catalog entries")
 return {"schema":"mid.dwd.domain-inventory-input.v1","productionApproved":False,
         "expectedParameters":{"icon-d2":list(fields)},
         "expectedLeads":{"icon-d2/"+f:list(field_leads(f)) for f in fields},
         "records":rows}

def main():
 import requests
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("--last-run",required=True,help="Last complete DWD ICON-D2 UTC cycle YYYYMMDDHH")
 parser.add_argument("--output",required=True,type=Path)
 parser.add_argument("--scope",choices=("core","snow"),default="core",help="Snow is an isolated original-field QA inventory, never production admission")
 parser.add_argument("--download",action="store_true",help="Download all scoped native files for subsequent separate WMO/ecCodes inventory")
 args=parser.parse_args()
 if args.output.exists():raise ValueError("immutable pilot output directory already exists")
 # Original directory listings and immutable GRIBs are independent reads.
 # Two separate Sessions bound upstream load and avoid thread-unsafe Session sharing.
 urls=[v1_directory(stamp,field) for stamp in cycles(args.last_run)
       for field in (*scope_fields(args.scope),"clat","clon")]
 def listing_worker(url):
  with requests.Session() as session:
   session.headers.update({"User-Agent":"MID-DWD-original-native-audit/1.0"})
   return read_listing(url,session)
 pages=map_two_at_a_time(urls,listing_worker)
 listings=dict(zip(urls,pages,strict=True))
 report=catalogue_v1(args.last_run,lambda url:listings[url],scope=args.scope)
 print(json.dumps({"stage":"official-directory-catalog","runs":report["expectedRuns"],
                   "directories":len(urls),"originals":len(report["files"]),
                   "productionApproved":False}),flush=True)
 args.output.mkdir(parents=True)
 try:
  if args.download:
   import threading
   progress_lock=threading.Lock()
   completed=0
   def original_worker(item):
    nonlocal completed
    with requests.Session() as session:
     session.headers.update({"User-Agent":"MID-DWD-original-native-audit/1.0"})
     result=download_native(item,args.output,session)
    with progress_lock:
     completed+=1
     if completed%24==0 or completed==len(report["files"]):
      print(json.dumps({"stage":"original-download","completed":completed,
                        "expected":len(report["files"]),"productionApproved":False}),flush=True)
    return result
   originals=map_two_at_a_time(report["files"],original_worker)
   for item,original in zip(report["files"],originals,strict=True):item.update(original)
   (args.output/"inventory-input.json").write_text(json.dumps(pin_original_inventory(report),separators=(",",":"))+"\n")
  (args.output/"catalog.json").write_text(json.dumps(report,ensure_ascii=False,separators=(",",":"))+"\n")
  print(json.dumps({"catalog":str(args.output/"catalog.json"),"runs":report["expectedRuns"],
                    "files":len(report["files"]),"rawDownloaded":args.download,
                    "productionApproved":False},ensure_ascii=False),flush=True)
 except BaseException:
  import shutil
  shutil.rmtree(args.output,ignore_errors=True)
  raise
if __name__=="__main__":main()
