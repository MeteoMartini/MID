"""Read-only acceptance before omitting data from an application artifact."""
import hashlib
import json
import urllib.request

URL='https://www.midwx.app/ruc/'
BASE='https://meteomartini.github.io/MID-Data/'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError('independent RUC redirect rejected')


def fetch_without_redirect(request, **kwargs):
    return urllib.request.build_opener(NoRedirect()).open(request, **kwargs)


def get(key, fetch=fetch_without_redirect):
    request=urllib.request.Request(URL+key,headers={
        'Accept-Encoding':'identity','Cache-Control':'no-cache',
        'User-Agent':'MID-RUC-Data/1.0 (+https://github.com/MeteoMartini/MID)'})
    with fetch(request,timeout=15) as response:
        if response.geturl() != URL+key:
            raise ValueError('independent RUC response origin changed')
        if response.headers.get('x-mid-ruc-data-plane')!='independent-v1':
            raise ValueError('same-origin independent RUC proxy not active')
        data=response.read(8_000_001)
    if len(data)>8_000_000:raise ValueError('RUC catalog too large')
    return data


def verify(fetch=fetch_without_redirect, *, require_fresh=False):
    import re
    pointer=json.loads(get('latest.json',fetch))
    ref=pointer.get('snapshot',{})
    sha=ref.get('sha256','')
    if (pointer.get('dataContract')!='ruc-schema-v1' or not re.fullmatch('[a-f0-9]{64}',sha)
            or ref.get('key')!=f'snapshots/{sha}.json'):
        raise ValueError('independent RUC delivery contract missing')
    raw=get(ref['key'],fetch)
    if len(raw)!=ref.get('bytes') or hashlib.sha256(raw).hexdigest()!=sha:
        raise ValueError('independent RUC immutable manifest integrity')
    meta=json.loads(raw)
    from check_ruc_health import verified_snapshot_contract,active_profile_valid
    from check_ruc_schedule_guard import run_time,DEFAULT_MAX_AGE_MINUTES
    import datetime as dt
    verified_snapshot_contract(meta)
    age=(dt.datetime.now(dt.timezone.utc)-run_time(meta['run'])).total_seconds()
    if not active_profile_valid(meta) or age < -300 or require_fresh and age>DEFAULT_MAX_AGE_MINUTES*60:
        raise ValueError('independent RUC profile/freshness invalid')
    return {'dataContract':'ruc-schema-v1','run':meta['run'],'snapshotSha256':sha,'appDataBytes':0}
