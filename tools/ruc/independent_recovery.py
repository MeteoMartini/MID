"""Read-only admission for the existing RUC watchdog in independent mode."""
import json
import os
from pathlib import Path
import re
import subprocess

REPO = 'MeteoMartini/MID-Data'
ACTIVE = ('queued', 'in_progress', 'waiting', 'pending', 'requested')


def admit(api, authority, publisher_sha):
    if (authority.get('repository') != REPO
            or authority.get('activationQualified') is not True
            or not re.fullmatch('[a-f0-9]{40}', publisher_sha or '')
            or authority.get('publisherSha') != publisher_sha):
        raise ValueError('independent recovery authority not qualified')
    def fence():
        branch = api('branches/main')
        if branch.get('protected') is not True or branch.get('commit', {}).get('sha') != publisher_sha:
            raise ValueError('independent publisher drift or protection missing')
    fence()
    workflow = api('actions/workflows/publish.yml')
    if workflow.get('path') != '.github/workflows/publish.yml' or workflow.get('state') != 'active':
        raise ValueError('independent publication workflow unavailable')
    for status in ACTIVE:
        payload = api('actions/workflows/publish.yml/runs?status=' + status + '&per_page=100')
        rows = payload.get('workflow_runs')
        count = payload.get('total_count')
        if (type(count) is not int or not isinstance(rows, list) or not 0 <= count < 100
                or count != len(rows)):
            raise ValueError('incomplete independent active-run inventory')
        for row in rows:
            if (row.get('path') != '.github/workflows/publish.yml'
                    or row.get('repository', {}).get('full_name') != REPO
                    or row.get('head_repository', {}).get('full_name') != REPO
                    or row.get('status') not in ACTIVE):
                raise ValueError('unexpected independent active-run identity')
        rows=[row for row in rows if row.get('head_branch')=='main']
        if rows:
            fence()
            return {'recover': False, 'reason': 'independent-data-publication-active'}
    fence()
    return {'recover': True, 'reason': 'qualified-data-only-recovery'}


if __name__ == '__main__':
    def api(path):
        return json.loads(subprocess.check_output(
            ['gh', 'api', '--hostname', 'github.com', '--method', 'GET', 'repos/' + REPO + '/' + path], timeout=30))
    authority = json.loads(Path('contracts/ruc-data-publisher.json').read_bytes())
    print(json.dumps(admit(api, authority, os.environ.get('MID_RUC_DATA_PUBLISHER_SHA'))))
