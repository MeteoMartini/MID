# LC2.52 R2 parity donor — no release candidate

This branch preserves a local overlapping implementation solely as a reviewed intake donor. The active runtime candidate is PR #1284 at `89482da20775d1a0cc3cbde38de725b45a1f0104` / tree `ffeb2d9aed979066431fdc0e7958d2646f54e6cc`. Do not open a second R2 release PR, enqueue, claim, mark Ready or dispatch from this donor. Its inherited `.647` target is historical input, not a release authority.

The donor is based on qualified premerge `.647` source `f907e8607a335c882041fd6107ab442d16068227`; it is not based on a promoted `.647` Stable. The active `.647` source was subsequently corrected at `394d08fd4584c72c99b9d76824c6dc779b5ec88e`, passed Source `50662415622/1` and was bot-merged as `8b0c47e488b58aa991461d7f4fdbec2acf0c53de`, tree `3f5d56f2792aee133c8401bdabe19cd3b1bf49fb`. Original installer `50663880853/1` remains authoritative; no activation replay.

Potentially useful deltas for #1284 intake:

- Raw point means retain unrounded values, while optional shared chart `displayValue` labels only the mean as a fixed amount class. Actual statistical bounds keep numeric labels and independent admission.
- Controlled expanded-day state preserves canonical selection across 7/14-day changes and initial deep links; actual coordinate/timezone changes clear expansion. Table activation transfers focus to actual details.
- Snow in native cm is separate even when total-water values are missing. Canonical full-day totals never become remaining-hour sums.
- Canonical duration uses `dayPrecipitationAssessment` with slot-normalized hourly and 15-minute inputs. Text colors use the shared contrast-derived temperature tone; scientific point/line colors remain raw. The 14-day ECMWF behavior and optional 7-day colors are preserved.
- Local calendar skybar gaps and true DST slot endpoints remain; Pro curve/ensemble and canonical hourly slots are preserved. Model wind indications remain separate from official warnings.

Evidence is limited: both TypeScript projects passed before the last duration attachment; app types passed after it. Pinned local unit run after the duration attachment: 1626 PASS / 5 unchanged environment skips. Twenty actual `ForecastCockpit` + production-CSS browser contexts passed on the preceding donor state: 320/390/768/1024/1440 px, Light/Dark, 100/200% text, minimum contrast 5.948:1. The stricter context-reset selector, final wind composition, duration and text-tone follow-ups require a new browser run. No physical-device, native-build, WidgetKit or VoiceOver claim.

The broad local diagnostic was deliberately interrupted (exit 130) with 43 findings and last progress 650/1104. Most refer to retired A/B/C DOM/source owners, and some numeric Node harnesses need CSS-module bundling updates. It is not complete qualification, and subsequent source changes invalidate it for approval. Its logs are `/tmp/mid-lc252-r2-full-regressions.log`. Full fresh native Source/A-B/signer/consumer/production gates remain mandatory for the integrated candidate. Do not copy this branch wholesale or treat its unit/browser evidence as approval for #1284.

OpenRouter request `mid-lc252-r2-shared-workspace-parity-20261220-01` returned provider HTTP429 / OUTCOME_UNKNOWN with no external answer, no accepted review and no inference replay authorization. Continue native verification; do not retry under a new ID.
