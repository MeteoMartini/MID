"""Keep promoted selector diagnostics separate from its one final JSON report."""
import datetime as dt
import json
from pathlib import Path
import re
import sys

MAX_BYTES = 65536
KEYS = {'directoryCandidateRun', 'gribAdmitted', 'publicationAuthorized', 'epsRequired', 'evidence'}


def extract_report(raw):
    if not isinstance(raw, bytes) or not 0 < len(raw) <= MAX_BYTES:
        raise ValueError('bounded original selector output required')
    lines = raw.decode('utf-8', errors='strict').splitlines()
    while lines and not lines[-1].strip():
        lines.pop()
    if not lines:
        raise ValueError('original selector JSON report missing')
    report = json.loads(lines[-1])
    if not isinstance(report, dict) or set(report) != KEYS:
        raise ValueError('original selector report shape changed')
    if any(report[key] is not False for key in ('gribAdmitted', 'publicationAuthorized', 'epsRequired')):
        raise ValueError('directory observation cannot grant GRIB or publication admission')
    if report['evidence'] != 'directory-listed, native-GRIB-not-yet-verified':
        raise ValueError('unrecognized selector evidence')
    run = report['directoryCandidateRun']
    if run is not None:
        if not isinstance(run, str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:00', run):
            raise ValueError('noncanonical native model run')
        if dt.datetime.strptime(run, '%Y-%m-%dT%H:%M').strftime('%Y-%m-%dT%H:%M') != run:
            raise ValueError('invalid native model run')
    diagnostics = []
    for line in lines[:-1]:
        if not line.strip():
            continue
        try:
            json.loads(line)
        except json.JSONDecodeError:
            diagnostics.append(line)
        else:
            raise ValueError('ambiguous multiple selector JSON reports')
    return report, diagnostics


def main(argv=None):
    args = sys.argv[1:] if argv is None else argv
    if len(args) != 2:
        raise ValueError('original stdout file and new JSON destination required')
    source, target = map(Path, args)
    if source.is_symlink() or target.exists() or target.is_symlink():
        raise ValueError('unsafe or stale selector output')
    with source.open('rb') as stream:
        raw = stream.read(MAX_BYTES + 1)
    report, diagnostics = extract_report(raw)
    for line in diagnostics:
        print(line, file=sys.stderr)
    with target.open('x', encoding='utf-8') as stream:
        stream.write(json.dumps(report, allow_nan=False, sort_keys=True) + '\n')


if __name__ == '__main__':
    main()
