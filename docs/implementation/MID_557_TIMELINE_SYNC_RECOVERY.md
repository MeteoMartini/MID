# MID .557 timeline synchronization recovery

User-authorized P0 recovery in #1083 for installer #1082.
Stable: c7460a6d147fd0e9415f118c321f98126cfaf69b (.556).
Frozen pending Main: 62788dbeaafc1a5870ebd3bf0cc118ddaa18060f.
Both original parents preserved; no reset, force-update or promotion.

## Proven failure mechanism

`RadarPanel` preserves `previousTimeline.current` as an original UTC validity and
uses `nearestAvailableFrameIndex` when source-confirmed frames arrive. Inserting
an earlier observation correctly moves the selected original term from index 0
to index 1. Index stability is not the physical-time selection contract.

The original browser helper required both DOM control values to remain equal to
the numeric index captured before the asynchronous source response. That can fail
even when both controls and the displayed validity are correct.

Native baseline 6f0d9182d295533dec27c560ac4e74ba43979748:
run 46885250794, job143474578976 SUCCESS; all four browser profiles, including
844/dark/classic, pass without changes to production code.

Controlled negative 77620bcd31c3ed0b150f080a8184f74026d99bf4:
run46886384300, job143478564085 FAILURE. The existing original composite-times
response is held until the first selection, then delivers its earlier original
radar timestamp. In 844/dark/classic the original numeric-index assertion fails
after exactly5000ms while the displayed requested validity is retained. The other
three profiles pass. This reproduces the failure mechanism and assertion site;
it does not retrospectively supply DOM telemetry missing from installer46872395911.

## Correction and permanent regression

Capture the exact selected option's `data-valid-time` before dispatch. Within the
same5000ms require that exact original UTC validity, equal current select/range
indices, valid range bounds, and the same displayed ISO UTC time. Wrong validity,
missing options, range/select disagreement or a stale visible timestamp still
fail. Never accept a nearest different term as success.

The delayed original-data arrival remains a permanent 844/dark/classic case.
It must demonstrate index0->1 while retaining the exact requested validity. Then
explicitly select the newly available earliest term and execute the unchanged
first/previous/next/keyboard boundary checks. Existing three Draft profiles remain;
844/dark/classic is added. No timeout increase, repeated seek, synthetic extra
input event, skip, snapshot mutation or product-data workaround.

The existing map contract regression also executes the actual production timeline
functions for predecessor insertion and proves that a stale index would select
the wrong original observation. The preflight test requires the affected profile.

Local Node24: syntax, map contract and14preflight tests pass. Local dependencies
are a diagnostic installation, not lockfile parity or a native browser acceptance;
Chromium's wrapper lacks its executable. Exact-head native CI remains required.
No runtime code, warning/data semantics, workflow permissions or release gates
are changed. Draft evidence is not Source/Installer/Stable authorization. The
current fix HEAD's native evidence and full release integration remain to verify.

## Native direct negative/positive acceptance

Fixf8921532b97194c8ff921a9f4a60adcd2bf0034a: run46887913737,
job143483853102 SUCCESS, Unit/Coverage SUCCESS. Native log explicitly records
`MID_TIMELINE_REINDEX_PRESERVED { selected: '1796216400', index: '1' }`.
All4real-map profiles pass, including the identical delayed844/dark/classic case.

## Controlled recovery integration

The existing trusted `mid-review-premerge-guard.mjs` already calls
`auditFailedRelease` for exactly one failed Installer when Main differs from
Stable. This independently binds source/ZIP lineage, immutable references,
complete attempt/job inventories and never-started deployments. It does not
permit manual merge, skipped gates or promotion. Historical canonical recovery
pattern: MID_C53_RELEASE_RECOVERY_0.9.85.355.md.

Same #1083 prepares a new .558 target from the still-materialized .556 source
mirrors, preserving allpending .557source changes. Remove the failed ZIP from
sourceHEAD; never rewrite Main or Stable. New notes and target are materialized by
the established release preparation. Fresh exactHEAD Draft QA and full Source
Gate must pass, then only the protected bot may merge, make a new ZIP and launch
the complete Installer. Old .557is not retried. #1024remains the separate CDowner.

The delayed-arrival profile pins Date only to its synthetic run's +80min
(reference hour +20min), and its synthetic serverTime uses the same value.
Real timers, RAF, browser action deadlines and all5000ms assertions keep running.
This isolates reindexing from the unrelated45min source-freshness boundary and
hour rollover, including late or slow CI starts. All other profiles retain their
existing clock behavior. API: Playwright Clock.setFixedTime (official docs).

Native00180de3/46890842829: Unit/Coverage SUCCESS; the delayed-reindex assertion
passes, but the existing immediate post-click next-term read observed the old
term before a React acknowledgement. This is not a qualified final HEAD.
The next-term test now waits for the exact validity captured by its one original
click, both controls and the ISO clock within5000ms, then repeats the original
strict equality assertion. No extra click, no synthetic event and no accepted
wrong/stuck term. A failure to acknowledge within that bound remains a failure.

The fixed-Date experiment98eaec53/46892150482 remains unqualified: the strict
post-return validity check caught a changed term. Final qualification instead
uses a Date-only offset into the same synthetic +80min fixture window: Date
continues advancing with real elapsed time, preserving distinct application
state timestamps. Native timers/RAF/performance/deadlines are never replaced.
Synthetic serverTime and totals generatedAt share the same offset, preventing
clock-incoherent future metadata. The unchanged strict validity/indices/clock
checks still decide success; no failed experiment is relabeled PASS.
