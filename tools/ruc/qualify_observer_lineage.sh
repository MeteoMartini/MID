#!/usr/bin/env bash
# Read-only: protect the observer/archiver profile, not unrelated app changes.
set -euo pipefail
proof="${RUNNER_TEMP}/mid-ruc-observer-lineage-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}.json"
[[ "${GITHUB_RUN_ID}" =~ ^[1-9][0-9]*$ && "${GITHUB_RUN_ATTEMPT}" =~ ^[1-9][0-9]*$ ]]
if [[ "${GITHUB_REPOSITORY}" != MeteoMartini/MID || "${GITHUB_REF}" != refs/heads/main ||
      "${GITHUB_REF_PROTECTED:-}" != true ]]; then
  echo 'ready=false' >> "$GITHUB_OUTPUT"
  exit 0
fi
protected_sha() {
  gh api --method GET "repos/MeteoMartini/MID/branches/$1" |
    jq -er --arg name "$1" 'select(.name==$name and .protected==true) | .commit.sha | select(test("^[a-f0-9]{40}$"))'
}
checkout_sha="$(git rev-parse HEAD)"
main_sha="$(protected_sha main)"
stable_sha="$(protected_sha mid-stable)"
echo "checkout_sha=$checkout_sha" >> "$GITHUB_OUTPUT"
echo "main_sha=$main_sha" >> "$GITHUB_OUTPUT"
echo "stable_sha=$stable_sha" >> "$GITHUB_OUTPUT"
if [[ "$checkout_sha" != "$stable_sha" || "${GITHUB_WORKFLOW_SHA:-}" != "$main_sha" ||
      "${GITHUB_SHA:-}" != "$main_sha" ]]; then
  echo 'ready=false' >> "$GITHUB_OUTPUT"
  echo '::notice::Observer hold: checkout, protected refs or workflow event changed.'
  exit 0
fi
test ! -e "$proof"
if [[ "$main_sha" != "$stable_sha" ]]; then
  origin="$(git remote get-url origin)"
  [[ "$origin" == https://github.com/MeteoMartini/MID || "$origin" == https://github.com/MeteoMartini/MID.git ]]
  # Only fetch immutable Git objects; never checkout, execute or publish Main.
  GIT_TERMINAL_PROMPT=0 timeout 45s git fetch --no-tags --no-recurse-submodules --depth=1 origin "$main_sha"
fi
# Mismatched profile is a negative observation; other steps cannot sample.
if ! python3 tools/ruc/ruc_observer_lineage.py --checkout "$checkout_sha" --main "$main_sha" \
      --stable "$stable_sha" --workflow-sha "$GITHUB_WORKFLOW_SHA" \
      --workflow-ref "$GITHUB_WORKFLOW_REF" --output "$proof"; then
  echo 'ready=false' >> "$GITHUB_OUTPUT"
  echo '::notice::Observer hold: exact reviewed profile not established.'
  exit 0
fi
if [[ "$(protected_sha main)" != "$main_sha" || "$(protected_sha mid-stable)" != "$stable_sha" ]]; then
  rm -- "$proof"
  echo 'ready=false' >> "$GITHUB_OUTPUT"
  echo '::notice::Observer hold: protected refs changed during profile proof.'
  exit 0
fi
echo "proof_path=$proof" >> "$GITHUB_OUTPUT"
echo 'ready=true' >> "$GITHUB_OUTPUT"
echo 'Read-only observer profile matches the actual protected workflow and Stable checkout.'
