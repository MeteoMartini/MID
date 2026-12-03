# Execution collector Run/Attempt QA after .550

Base main=mid-stable=latest v0.9.85.550 48cdc18e0675343b967d861a62db9f29ca647e0e. Existing #1024 HEAD148fd33f4920d61f8ddbde15b0f34bd17621ce2a retained as first parent, Stable as second. Previously delivered review consumer work stays on Stable; earlier unsent proposals remain archived in parent history, not activated.

The execution collector still required cross-endpoint creation/update equality. Reuse the shipped inspectRunAttemptClock while preserving common workflow/repository/actor/check-suite/attempt/start identity. Require job completion before both endpoint completion timestamps and capture both full private endpoint fingerprints across independent reads. No receipt, permission, workflow, target or authority change.

Node24 local:131 passed,0 failed,1 historical #1069-only live test skipped out of132;git diff --check clean. New positive cases cover Source and Installer clocks; negative cases cover attempt-only final creation drift, impossible creation, mismatched start and uploads/jobs later than attempt completion. These are fixtures, not a real rerun artifact/signature/producer-provenance qualification. New exact-head native QA and normal versioned Source/Bot/ZIP/Installer/Worker/Pages/Stable/catalog integration remain mandatory. No version slot reserved and no Ready.

Overall CD remains incomplete: full protected execution/merge/installer/product provenance, authenticated bounded operative mitigation, atomic reservation/recovery, build-once and productive same-tree A/B. Estimate remains3–5 architecture builds, plan4, subject to acceptance findings. Source signature pilot46705702117 successful only for its original scoped claims.
