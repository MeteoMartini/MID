"""Re-admit an equivalent promoted decoder without requiring idle application Main."""
import json
from pathlib import Path
import re
import subprocess
import sys
import os
sys.path.insert(0,str(Path('.mid/tools/ruc').resolve()))
from prepared_snapshot import compatibility


def current():
    p=json.loads(subprocess.check_output(['gh','api','--hostname','github.com','repos/MeteoMartini/MID/git/ref/heads/mid-stable'],timeout=30))
    sha=p.get('object',{}).get('sha','')
    if not re.fullmatch('[a-f0-9]{40}',sha):raise ValueError('promoted decoder SHA')
    return sha

expected=os.environ['EXPECTED_STABLE'];actual=current()
if actual!=expected:
    subprocess.run(['git','-C','.mid','fetch','--no-tags','--depth=128','origin',actual],check=True,timeout=60)
    subprocess.run(['git','-C','.mid','merge-base','--is-ancestor',expected,actual],check=True,timeout=30)
    subprocess.run(['git','-C','.mid','worktree','add','--detach','../.mid-decoder-recheck',actual],check=True,timeout=60)
    if compatibility(Path('.mid'))!=compatibility(Path('.mid-decoder-recheck')):raise ValueError('promoted decoder contract changed; retain public data and requalify')
if current()!=actual:raise ValueError('decoder drift during independent data readmission')
print(json.dumps({'schema':'mid.data.decoder-fence.v1','originalDecoderSha':expected,'currentDecoderSha':actual,'equivalent':True,'applicationMainIdleRequired':False}))
