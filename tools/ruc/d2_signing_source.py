"""Read-only preflight for the dormant independent D2 reusable signer."""
import argparse
import json
import os
from pathlib import Path
import subprocess
from d2_data_authority import pin_science, preserve_science, ScienceSource


def get(path):
    if not path.startswith('repos/MeteoMartini/MID/'):
        raise ValueError('unexpected science repository')
    return json.loads(subprocess.check_output(
        ['gh','api','--hostname','github.com','--method','GET',path],
        text=True, timeout=30))


def head(repo):
    def git(*args):
        return subprocess.check_output(['git','-C',str(repo),*args],text=True,timeout=30).strip()
    return ScienceSource(git('rev-parse','HEAD'),git('rev-parse','HEAD^{tree}'))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode',choices=('pin','recheck'))
    parser.add_argument('--checkout',type=Path,default=Path('.science'))
    args=parser.parse_args()
    if args.mode=='pin':
        source=pin_science(get)
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:
            f.write(f'sha={source.commit}\ntree={source.tree}\n')
    else:
        source=ScienceSource(os.environ['SCIENCE_SHA'],os.environ['SCIENCE_TREE'])
        if head(args.checkout)!=source:
            raise ValueError('science checkout differs from protected historical source')
        preserve_science(get,source)
    print(json.dumps({'scienceSha':source.commit,'treeSha':source.tree}))


if __name__=='__main__':
    main()
