#!/usr/bin/env python3
"""Read-only selection + existing native admission for an independent D2 signer.

Only the protected MID-Data Full job using a promoted MID policy may select
this mode. No argument, archive, environment override or fallback can replace
that policy. This does not sign, dispatch, publish or transfer a schedule.
"""
from __future__ import annotations

import argparse
from dataclasses import dataclass
import json
import os
from pathlib import Path
import subprocess
from typing import Callable

from d2_data_authority import (DATA, DATA_ID, MID, CALLER, CallerAuthority, Authority,
    ScienceSource, DataD2Admission, positive, sha, validate_caller,
    resolve_data_d2_artifact, preserve_science, require_protected_data_main)
from augment_compressed_native_d2 import attach_or_skip_stale
from select_protected_d2_approval import select as select_legacy

SCHEMA = 'mid.d2.data-approval-policy.v1'
SELECTION = 'mid.d2.authority-selection.v1'
POLICY = Path(__file__).with_name('d2-data-approval-policy.json')
WORKFLOW = 'mid-d2-data-approval.yml'
PRODUCER = DATA + '/.github/workflows/produce.yml@refs/heads/main'


@dataclass(frozen=True)
class Policy:
    mode: str
    signer_sha: str | None
    workflow_id: int | None


def parse_policy(value: object) -> Policy:
    if (not isinstance(value, dict) or set(value) != {'schema','mode','signerSha','dataWorkflowId'}
            or value.get('schema') != SCHEMA):
        raise ValueError('Unknown independent D2 promoted policy')
    if value['mode'] == 'legacy-v1' and value['signerSha'] is None and value['dataWorkflowId'] is None:
        return Policy('legacy-v1', None, None)
    if value['mode'] == 'data-oidc-v1' and sha(value['signerSha']) and positive(value['dataWorkflowId']):
        return Policy('data-oidc-v1', value['signerSha'], value['dataWorkflowId'])
    raise ValueError('Invalid or incomplete promoted D2 policy; no fallback')


def bounded_json(path: Path, limit: int) -> dict:
    if path.is_symlink() or not path.is_file() or not 0 < path.stat().st_size <= limit:
        raise ValueError('Unsafe D2 trust input')
    value = json.loads(path.read_bytes())
    if not isinstance(value, dict):
        raise ValueError('D2 trust input is not an object')
    return value


def gh_get(path: str) -> dict:
    if not any(path.startswith('repos/' + repo + '/') for repo in (MID, DATA)):
        raise ValueError('Unknown D2 authority repository')
    result = subprocess.run(['gh','api','--hostname','github.com','--method','GET',path],
                            check=True,text=True,capture_output=True,timeout=30)
    value = json.loads(result.stdout)
    if not isinstance(value, dict):
        raise ValueError('D2 GitHub API response is not an object')
    return value


def verify_job(env: dict, get: Callable) -> str:
    data_sha = env.get('GITHUB_SHA')
    if (env.get('GITHUB_ACTIONS') != 'true' or env.get('GITHUB_REPOSITORY') != DATA
            or env.get('GITHUB_REPOSITORY_ID') != str(DATA_ID)
            or env.get('GITHUB_REF') != 'refs/heads/main' or env.get('GITHUB_REF_PROTECTED') != 'true'
            or env.get('GITHUB_EVENT_NAME') not in ('schedule','workflow_dispatch')
            or env.get('GITHUB_WORKFLOW_REF') != PRODUCER or not sha(data_sha)
            or env.get('GITHUB_WORKFLOW_SHA') != data_sha):
        raise ValueError('Not the protected independent MID-Data Full consumer')
    require_protected_data_main(get, data_sha)
    return data_sha


def verify_checkout(expected: str, get: Callable, root: Path) -> ScienceSource:
    def git(*args):
        return subprocess.check_output(['git','-C',str(root),*args],text=True,timeout=30).strip()
    source = ScienceSource(git('rev-parse','HEAD'),git('rev-parse','HEAD^{tree}'))
    if source.commit != expected:
        raise ValueError('D2 policy checkout differs from protected science SHA')
    # The policy is part of the actual checked-out tree, not altered by the
    # downloaded data, a caller-provided filename, or ambient workspace edits.
    rel = 'tools/ruc/d2-data-approval-policy.json'
    expected_bytes = subprocess.check_output(['git','-C',str(root),'show',f'{source.commit}:{rel}'],timeout=30)
    policy_path = root/rel
    if policy_path.is_symlink() or policy_path.read_bytes() != expected_bytes:
        raise ValueError('D2 promoted policy bytes changed')
    return preserve_science(get, source)


def verify_workflow(get: Callable, policy: Policy) -> int:
    if policy.mode != 'data-oidc-v1':
        raise ValueError('Independent D2 route is disabled')
    registered = get(f'repos/{DATA}/actions/workflows/{WORKFLOW}')
    if (registered.get('id') != policy.workflow_id or registered.get('path') != CALLER
            or registered.get('state') != 'active'):
        raise ValueError('Independent D2 registered caller differs from promoted pin')
    return policy.workflow_id


def observe_success_inventory(data_sha: str, get: Callable) -> tuple[list[dict], tuple]:
    prefix = f'repos/{DATA}/actions/workflows/{WORKFLOW}/runs'
    if not sha(data_sha):
        raise ValueError('Independent D2 inventory requires exact Data Main SHA')
    # GitHub filters workflow runs by exact head SHA and caps filtered search
    # at 1000. No recent-page ordering assumption or partial inventory fallback.
    query = prefix+f'?branch=main&status=success&head_sha={data_sha}&per_page=100&page='
    rows = []
    total = None
    ids = set()
    for page in range(1,11):
        inventory = get(query+str(page))
        count = inventory.get('total_count')
        current = inventory.get('workflow_runs')
        if (type(count) is not int or count < 0 or count > 1000
                or (total is not None and count != total)
                or not isinstance(current,list)
                or len(current) != min(100,max(0,count-len(rows)))):
            raise ValueError('Incomplete independent D2 workflow run inventory')
        total = count
        for row in current:
            if (not isinstance(row,dict) or not positive(row.get('id'))
                    or row['id'] in ids or row.get('head_sha') != data_sha):
                raise ValueError('Incomplete independent D2 workflow run inventory')
            ids.add(row['id'])
            rows.append(row)
        if len(rows) == total:
            break
    if len(rows) != total:
        raise ValueError('Incomplete independent D2 workflow run inventory')
    # Bind all returned run identities, not mutable timing fields. A new success
    # or attempt, removed run, or cross-authority drift must not silently reuse
    # an older selection, including on a cold consumer without local state.
    fingerprint = (total, tuple(sorted(
        (r['id'], r.get('run_attempt'), r.get('head_sha'), r.get('workflow_id'),
         r.get('path'), r.get('event'), r.get('head_branch'),
         r.get('status'), r.get('conclusion'),
         (r.get('repository') or {}).get('id'),
         (r.get('head_repository') or {}).get('id')) for r in rows)))
    return rows, fingerprint


def current_caller(policy: Policy, data_sha: str, get: Callable) -> tuple[int, CallerAuthority | None, tuple]:
    require_protected_data_main(get, data_sha)
    wid = verify_workflow(get, policy)
    current, inventory = observe_success_inventory(data_sha, get)
    if not current:
        return wid, None, inventory
    row = max(current, key=lambda x:x['id'])
    caller = CallerAuthority(policy.signer_sha,data_sha,row['id'],row.get('run_attempt'))
    validate_caller(row,caller)
    if row.get('workflow_id') != wid:
        raise ValueError('Independent D2 inventoried workflow differs from promoted pin')
    return wid, caller, inventory


def select_data(policy: Policy, data_sha: str, get: Callable) -> dict:
    wid, caller, before = current_caller(policy, data_sha, get)
    result = resolve_data_d2_artifact(get,caller,wid) if caller is not None else None
    wid_after, caller_after, after = current_caller(policy, data_sha, get)
    if (wid_after,caller_after,after) != (wid,caller,before):
        raise ValueError('Independent D2 successful run inventory changed; no older fallback')
    if caller is None:
        return {'available':False,'reason':'no successful independent D2 approval for exact Data Main'}
    # No unrelated older artifact fallback when a current purported success is invalid.
    return {'available':True,'repository':DATA,**result}


def write_selection(path: Path, selection: dict) -> None:
    with path.open('x',encoding='utf8') as f:
        f.write(json.dumps(selection,sort_keys=True)+'\n')


def select_for_policy(policy: Policy, data_sha: str, science_sha: str, get: Callable) -> dict:
    if policy.mode == 'legacy-v1':
        selected = select_legacy(science_sha)
        if selected['available']:
            selected['repository'] = MID
    else:
        selected = select_data(policy,data_sha,get)
    return {'schema':SELECTION,'mode':policy.mode,'consumerScienceSha':science_sha,**selected}


def resolve_downloaded(policy: Policy, selected: dict, data_sha: str, science_sha: str,
                       approval: Path, get: Callable) -> tuple[str, DataD2Admission | None]:
    if (selected.get('schema') != SELECTION or selected.get('mode') != policy.mode
            or selected.get('consumerScienceSha') != science_sha or selected.get('available') is not True
            or not positive(selected.get('runId')) or not positive(selected.get('artifactId'))):
        raise ValueError('D2 original selection does not bind promoted consumer mode')
    if policy.mode == 'legacy-v1':
        expected = select_legacy(science_sha,str(selected['runId']))
        if selected != {'schema':SELECTION,'mode':policy.mode,'consumerScienceSha':science_sha,
                        'repository':MID,**expected}:
            raise ValueError('Legacy D2 artifact selection changed')
        return science_sha,None
    wid, current, inventory = current_caller(policy,data_sha,get)
    caller = CallerAuthority(policy.signer_sha,data_sha,selected['runId'],selected.get('runAttempt'))
    if current != caller:
        raise ValueError('Independent D2 selection is no longer latest for exact Data Main')
    actual = resolve_data_d2_artifact(get,caller,wid)
    if selected != {'schema':SELECTION,'mode':policy.mode,'consumerScienceSha':science_sha,
                    'available':True,'repository':DATA,**actual}:
        raise ValueError('Independent D2 artifact selection changed or crossed authority')
    # Science SHA is an assertion until cryptographic verification. Its Git
    # tree must be real and on promoted history, not the current App Main.
    if approval.is_symlink() or (approval/'d2-original-approved').is_symlink():
        raise ValueError('Untrusted independent D2 approval directory')
    index = bounded_json(approval/'d2-original-approved/index.json',1024*1024)
    signed_science = index.get('sourceApprovalCommitSha')
    if not sha(signed_science):
        raise ValueError('Original signed science identity absent')
    commit = get(f'repos/{MID}/git/commits/{signed_science}')
    if commit.get('sha') != signed_science:
        raise ValueError('Original science Git identity invalid')
    science = ScienceSource(signed_science,commit.get('tree',{}).get('sha'))
    preserve_science(get,science)
    def recheck_latest():
        if current_caller(policy,data_sha,get) != (wid,caller,inventory):
            raise ValueError('Independent D2 latest selection changed during archive admission')
    recheck_latest()
    authority = Authority(policy.signer_sha,data_sha,science,caller.run_id,caller.run_attempt)
    return science.commit, DataD2Admission(authority,wid,actual['artifactId'],actual['artifactDigest'],get,recheck_latest)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=('select','attach'))
    parser.add_argument('--science-sha',required=True)
    parser.add_argument('--selection',type=Path,required=True)
    parser.add_argument('--github-output',type=Path)
    parser.add_argument('--snapshot',type=Path)
    parser.add_argument('--approval',type=Path)
    args=parser.parse_args()
    root=Path(__file__).resolve().parents[2]
    data_sha=verify_job(os.environ,gh_get)
    verify_checkout(args.science_sha,gh_get,root)
    policy=parse_policy(bounded_json(POLICY,4096))
    if args.mode=='select':
        if args.github_output is None or args.snapshot is not None or args.approval is not None:
            parser.error('selection requires GitHub output only')
        selected=select_for_policy(policy,data_sha,args.science_sha,gh_get)
        write_selection(args.selection,selected)
        with args.github_output.open('a',encoding='utf8') as f:
            f.write('available='+str(selected['available']).lower()+'\n')
            if selected['available']:
                for key,value in [('repository',selected['repository']),('run_id',selected['runId']),('artifact_id',selected['artifactId']),('artifact_digest',selected['artifactDigest'])]:
                    f.write(f'{key}={value}\n')
        print('D2 authority selection: '+policy.mode+'; '+('available' if selected['available'] else 'no matching original'))
    else:
        if args.github_output is not None or args.snapshot is None or args.approval is None:
            parser.error('attach requires snapshot and approval only')
        selected=bounded_json(args.selection,4096)
        source,context=resolve_downloaded(policy,selected,data_sha,args.science_sha,args.approval,gh_get)
        result=attach_or_skip_stale(args.snapshot,args.approval,source,skip_stale=True,independent_d2=context)
        print(json.dumps(result,sort_keys=True))


if __name__=='__main__':
    main()
