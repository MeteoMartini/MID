#!/usr/bin/env bash
set -euo pipefail
# Original scientific commands from promoted MID .610/.612.
# Run inside the exact .mid science checkout with the native data run identity.

# RUC-Downloadfehler und frühe Vollständigkeitsprüfung offline testen
python tools/ruc/timed_command.py download-tests -- python tools/ruc/test_fetch_resilience.py

# Neuesten vollständigen RUC/RUC-EPS-Lauf laden und dekodieren
python tools/ruc/timed_command.py --timeout 3000 core-download-decode -- python tools/ruc/fetch_and_build_ruc.py --output .ruc-out

# RUC-Wire- und Pages-Free-Profil prüfen
python tools/ruc/timed_command.py strict-health-tests -- python tools/ruc/test_ruc_health_check.py
python tools/ruc/timed_command.py wire-tests -- python tools/ruc/test_ruc_pack.py
python tools/ruc/timed_command.py native-isolation-tests -- python tools/ruc/test_ruc_native_sidecar.py
python tools/ruc/timed_command.py pages-tests -- python tools/ruc/test_prepare_ruc_pages.py
python -m unittest discover -s tools/ruc -p test_augment_compressed_native_d2.py -v
python -m unittest discover -s tools/ruc -p test_select_protected_d2_approval.py -v
python -m unittest discover -s tools/ruc -p test_d2_data_authority.py -v
# The preparer preserves the verified index after DWD build_synoptic
# and directly before the legacy raw-budget projection.
# This raw staging profile is never uploaded/published as a fallback.
python tools/ruc/timed_command.py sidecars-and-pages -- python tools/ruc/prepare_ruc_pages.py --codec-staging --source .ruc-out --output .ruc-pages
# Keep the established raw decoder recovery independent of the codec.
# Byte-project the same run's first 15 terms; rapid/extreme axes stay unchanged.
python tools/ruc/timed_command.py legacy-rollback -- python tools/ruc/prepare_legacy_core_rollback.py .ruc-out .ruc14-reference .ruc14-rollback > .ruc-legacy-rollback-proof.json

# Vollständig verlustfreie RUC-Daten byte- und meteorologisch unabhängig prüfen
set -euo pipefail
python tools/ruc/test_activate_lossless_snapshot.py
python tools/ruc/timed_command.py codec-build -- python tools/ruc/prepare_lossless_snapshot.py .ruc-pages/ruc .ruc-codec-candidate
python tools/ruc/timed_command.py full-js-byte-proof -- node tools/ruc/verify_lossless_migration.mjs .ruc-pages/ruc .ruc-codec-candidate > .ruc-codec-proof.json
python tools/ruc/timed_command.py activate-verified-codec -- python tools/ruc/activate_lossless_snapshot.py .ruc-pages/ruc .ruc-codec-candidate .ruc-codec-proof.json .ruc-compressed/ruc > .ruc-activation-proof.json
python - <<'PY'
import json
proof=json.load(open('.ruc-activation-proof.json'))
assert proof['schema']=='mid.ruc.activation-proof.v1'
assert proof['sourceRollbackIntact'] is True
assert proof['physicalBytes']<proof['budgetBytes']==900000000
print('RUC: lossless full replacement prepared, verified '+str(proof['fullDecodedParts'])+' parts, '+str(proof['physicalBytes'])+' bytes.')
PY
# Optional real DWD ICON-D2 CW/WW +13/+14/+16/+17h, only when source
# time, model, native grid and SHA were independently verified.
# Keep previously archived raw recovery exactly unchanged.
if [ -f .ruc-out/synoptic-fields-full-index.json ] && [ -d .ruc-out/synoptic-fields ]; then
  python tools/ruc/augment_compressed_synoptic.py .ruc-compressed/ruc .ruc-out/synoptic-fields-full-index.json .ruc-out/synoptic-fields > .ruc-extra-synoptic-proof.json
  python - <<'PY'
import json
report=json.load(open('.ruc-extra-synoptic-proof.json'))
assert report['schema']=='mid.ruc.optional-synoptic.v1'
if report.get('admittedHours'):
    assert report['sourceRawUnchanged'] is True
    assert set(report['admittedHours']).issubset({13,14,16,17})
    assert report['finalPhysicalBytes']<900000000
    print('RUC Zusatzkarten: geprüfte ICON-D2 CW/WW-Termina '+str(report['admittedHours'])+' im komprimierten Paket')
else:
    print('RUC Zusatzkarten: keine belegten zusätzlichen ICON-D2-Termine, altes Quellenangebot bleibt erhalten')
PY
else
  echo '::notice::Keine vollständige synoptische Quelle vorhanden; RUC und Raw-Rollback bleiben unverändert'
fi
# Optional native RUC map horizon, strictly separate from core/EPS.
# Never change the immutable raw rollback or the codec proof.
python - <<'PYMAP'
import json,shutil,subprocess,sys,time
from pathlib import Path
sys.path.insert(0,'tools/ruc')
from admit_ruc_map_candidate import admit_optional
map_started=time.monotonic()
source=Path('.ruc-out')
try:
    from datetime import datetime,timedelta
    core=json.loads((source/'latest.json').read_text())
    if len(core['deterministic']['times'])==28:
        run=datetime.fromisoformat(core['run'].replace('Z','+00:00'))
        expected=[run+timedelta(hours=i) for i in range(28)]
        for name in ('deterministic','epsSummary','eps'):
            if [datetime.fromisoformat(t.replace('Z','+00:00')) for t in core[name]['times']]!=expected:
                raise ValueError('invalid native 27h map/core axis: '+name)
        print('RUC maps reuse the already validated native 27h core; no duplicate download')
    else:
        subprocess.run([sys.executable,'tools/ruc/prepare_ruc_map_source.py','--core',str(source),'--staging','.ruc-stage','--output','.ruc-map-source'],check=True,timeout=180)
        source=Path('.ruc-map-source')
except (subprocess.SubprocessError,OSError) as error:
    shutil.rmtree('.ruc-map-source',ignore_errors=True)
    print('::notice::RUC +27h map-only source unavailable; verified core horizon retained: '+str(error))
# Existing snapshot corruption is fatal. Optional map failure must
# not block the independently verified RUC core/point forecast (#350).
proof=admit_optional(Path('.ruc-compressed/ruc'),source,Path('.ruc-map-candidate'))
proof['mapPreparationSeconds']=round(time.monotonic()-map_started,2)
if proof['admitted']:
    assert proof['sourceRawUnchanged'] is True and proof['codecProofUnchanged'] is True
    assert proof['finalPhysicalBytes']<900000000
else:
    assert proof['coreRetained'] is True
    print('::notice::Optional RUC maps skipped; verified core retained: '+proof['reason'])
Path('.ruc-map-admission-proof.json').write_text(json.dumps(proof)+'\n')
print('RUC_MAP_ADMISSION '+json.dumps(proof))
PYMAP
# Same native run, nine checked pressure/surface components, full hourly axis.
# Isolated timeout: preserve the independently verified core on optional failure.
ruc_composite_source=.ruc-out
if [ -d .ruc-map-source ]; then ruc_composite_source=.ruc-map-source; fi
ruc_composite_status=0
timeout 300 python tools/ruc/build_ruc_synoptic_fields.py --snapshot .ruc-compressed/ruc --source "$ruc_composite_source" --staging .ruc-stage --candidate .ruc-synoptic --report .ruc-synoptic-proof.json || ruc_composite_status=$?
if [ "$ruc_composite_status" -eq 3 ]; then
  echo '::error::RUC Snapshot-Integrität verletzt'; exit 1
elif [ "$ruc_composite_status" -ne 0 ]; then
  echo '::notice::RUC Synoptik/Wetter nicht vollständig; geprüfter Kern bleibt erhalten'
else
  cat .ruc-synoptic-proof.json
fi
mv .ruc-pages/ruc .ruc-raw
mv .ruc-compressed/ruc .ruc-pages/ruc
