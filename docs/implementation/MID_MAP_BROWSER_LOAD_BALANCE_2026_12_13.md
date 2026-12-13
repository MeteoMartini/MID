# Complete native map case load balance

Source49152831805/1 at source60bf0484f7940d7d2a276018d47c635d9f889a2f
failed the existing780-second map2/3 step limit. Nine complete cases passed;
1440px dark/classic was still executing. Chromium download completed in seven
seconds; this was not a stalled download. No failed product assertion is proven.

The original log records desktop1024 cases at121.3s,116.2s and120.8s.
The last1440px case started19:34:34.998Z and was stopped19:36:34.309Z.
Map3/3 in the same Source run passed four complete cases and finished its
regression at19:30:08Z, about409seconds after the19:23:19.170Z start. Prior
Source49147388042/1 completed map2/3 successfully; timings vary. CPU/GPU/host
contention is not established by these logs and no P95 claim follows.

Move only the complete1440px dark/classic case from2/3 to3/3. The partition
becomes10/9/5, exactly24 unique viewport/theme/design cases. All test bodies,
assertions, six widths, both themes/designs, surroundings checks, single desktop
context, mobile concurrency and20 reload/GC memory cycles on1/3 remain intact.
The Source780-second step cap, Installer budgets and every existing gate remain
unchanged. No new job, parallel train, timeout increase or test omission.

Existing partition regressions assert the full union and uniqueness, the exact
transfer and retained memory/concurrency. Fresh exact-head A/B and Source must
execute the new partition before the existing SHA-bound bot may merge. The
failed original remains evidence; old successful runs do not accept this head.
