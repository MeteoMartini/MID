# Bounded postmerge PR visibility mitigation

Released base: v0.9.85.566, 5db4ede669dc6af598a8a80f82aa6dacade8aa20.

Publisher47316070034 failed before claim/POST with MID_INSTALL_DISPATCH_PR. The original rejected PR body was not captured; later authenticated PR reads match all expected fields. Eventual consistency is a hypothesis, not a proven incident cause.

The dispatcher now names failed PR predicates without emitting response bodies, actor details or credentials. All twelve previous acceptance predicates remain mandatory. A bounded GET-only probe admits at most three PR reads with1/2second waits, exclusively when PR number, non-Draft state, head SHA/branch/repository and base SHA/branch/repository already match and the PR is open/closed with merged=false/null and merged_by=null. Each final response must satisfy all original predicates, including exact merged bot and merge SHA. Wrong identity/confirmed wrong bot/merge, malformed state, transport or wait error holds immediately. Persistent unconfirmed state holds after three reads. No claim, POST, rerun or mutation is retried.

The existing30-request adapter cap remains unchanged. Additional reads can exhaust the existing request budget; this holds rather than raising the cap or replaying a POST. Existing second fence, claim/policy checks and all subsequent Source/Publisher/ZIP/Installer/Stable/signature/consumer requirements remain intact. Private fsync receipt persistence and30-day artifact retention are unchanged.

Local Node24 suite:66 tests pass (39 existing claim/dispatch/recovery plus27 PR-diagnostic/visibility tests). Tests include immediate confirmation, delayed confirmation, persistent state, identity drift and transport failure. This is synthetic transport evidence, not proof of the original failure cause or a live original receipt upload. Native Draft QA and normal release qualification are still required.

Safe operational disposition: ambiguous dispatch outcome remains HOLD; reconcile read-only before any manual recovery. Never fabricate an original receipt from observed execution. Historical queue contradictions remain unresolved and cannot authorize deletion/retry or global idle. Productive reuse and actual successor/recovery effects remain unqualified. Keep #526/#983 open. No new scheduler, permission, service, expense or relaxed release gate.
