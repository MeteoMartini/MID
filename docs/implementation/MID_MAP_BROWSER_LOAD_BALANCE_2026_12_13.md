# Complete native map case load balance

Source 49152831805/1 at source 60bf0484f7940d7d2a276018d47c635d9f889a2f
failed the existing 780-second map 2/3 step limit. Nine complete cases passed;
1440 px dark/classic was still executing. Chromium download completed in seven
seconds. No failed product assertion or stalled download is established.

The original log records desktop 1024 px cases at 121.3 s, 116.2 s and 120.8 s.
The last 1440 px case started at 19:34:34.998Z and stopped at 19:36:34.309Z.
Map 3/3 in the same Source run passed four complete cases and finished its
regression at 19:30:08Z, about 409 seconds after the 19:23:19.170Z start. Prior
Source 49147388042/1 completed map 2/3 successfully; timings vary. CPU/GPU/host
contention is not established by these logs, and no P95 claim follows.

Only the complete 1440 px dark/classic case moves from 2/3 to 3/3. The partition
becomes 10/9/5, exactly 24 unique viewport/theme/design cases. All browser-case
bodies and product assertions, six widths, both themes/designs, surroundings
checks, single desktop context, mobile concurrency and 20 reload/GC memory
cycles on 1/3 remain intact. The partition-contract assertions in the regression,
installer and unified-map checks were updated to require that exact transfer
and the complete unchanged case union; they are not described as unchanged.
The Source 780-second step cap, Installer budgets and every existing gate remain
unchanged. No new job, parallel train, timeout increase or test omission.

Fresh exact-head A/B and Source must execute the new partition before the
existing SHA-bound bot may merge. The failed original remains evidence; old
successful runs do not accept a later head. This wording correction is tracked
as a bounded documentation follow-up; it changes no case or runtime admission.
