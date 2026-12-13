# MID data publication trust boundary

Only public weather data. No app deployments, source/Main/Stable writes to MID,
paid services, new credentials or independent scheduler. Code changes through
reviewed branches after initial bootstrap; preserve pinned Actions and strict
artifact IDs/digests, promoted source lineage, decoder and freshness gates.
Do not treat a self-declared receipt or schema label as producer authentication.
Publish only through the single `mid-data-pages` workflow lease. A failed
deployment or readback is not a successful cutover; retain original evidence.
