"""DWD ICON-D2 v1 source identity, not GRIB or production admission."""
from datetime import datetime
import re
from urllib.parse import quote

V1_ROOT = 'https://opendata.dwd.de/weather/nwp/v1/m/icon-d2/p/'
V1_LAYOUT = 'dwd-nwp-v1'
_FIELDS = frozenset(('t_2m', 'pmsl', 'u_10m', 'v_10m', 'vmax_10m', 'clct', 'ww',
                     't', 'relhum', 'tot_prec', 'h_snow', 'snow_gsp', 'snow_con', 'clat', 'clon'))
_COORDS = frozenset(('clat', 'clon'))
_PRESSURE = frozenset(('t', 'relhum'))


def v1_directory(stamp, field):
    if not isinstance(stamp, str) or not re.fullmatch(r'[0-9]{10}', stamp):
        raise ValueError('Exact D2 UTC cycle required')
    dt = datetime.strptime(stamp, '%Y%m%d%H')
    if dt.hour % 3 or field not in _FIELDS:
        raise ValueError('Unqualified D2 v1 run or parameter')
    level = '/lvt1/100/lv1/85000' if field in _PRESSURE else ''
    run = quote(dt.strftime('%Y-%m-%dT%H:00'), safe='-T')
    return f'{V1_ROOT}{field.upper()}{level}/r/{run}/s/'


def v1_entry(stamp, field, lead):
    directory = v1_directory(stamp, field)
    if type(lead) is not int or not 0 <= lead <= 48 or (field in _COORDS and lead != 0):
        raise ValueError('Unqualified D2 v1 forecast lead')
    source_file = f'PT{lead:03d}H00M.grib2'
    return {'model': 'icon-d2', 'run': stamp + '00', 'parameter': field, 'leadHours': lead,
            'sourceUrl': directory + source_file, 'sourceFile': source_file,
            'file': f'icon-d2-v1-{stamp}-{field}-{source_file}',
            'sourceLayout': V1_LAYOUT, 'grid': 'unverified-native-required'}


def v1_listed_entry(stamp, field, lead, links):
    entry = v1_entry(stamp, field, lead)
    # DWD directory indexes may use a relative basename or an absolute URL.
    # Do not accept a matching basename from another origin, cycle or field.
    url = entry['sourceUrl']
    allowed = (entry['sourceFile'], url, url.replace('%3A', ':'))
    if sum(link in allowed for link in links) != 1:
        raise ValueError(f'Missing/duplicate original D2 v1 {field} {stamp} +{lead}')
    return entry


def validate_v1_entry(item):
    run = item.get('run')
    if not isinstance(run, str) or not re.fullmatch(r'[0-9]{12}', run) or run[-2:] != '00':
        raise ValueError('Invalid D2 v1 UTC run identity')
    expected = v1_entry(run[:10], item.get('parameter'), item.get('leadHours'))
    if any(item.get(key) != value for key, value in expected.items()):
        raise ValueError('D2 v1 source/storage identity mismatch')
    return expected
