# MID map browser regression shard balance — evidence and candidate

The three original, successful map-job sets below have identical complete
functional case inventories and the additional 20-cycle memory job. The
proposed exchange moves 1440 light/classic from 3/3 to 1/3 and 1024 light/next
from 1/3 to 3/3. Both are sequential desktop cases. The 24-case 9/9/6
partition, one memory probe, surroundings matrix, GPU concurrency, test
assertions, budgets and source/installer/revision gates remain unchanged.

| Exact original run / jobs 1, 2, 3 | Original job duration s | 1440 light/classic s | 1024 light/next s | Estimated map-shard max s |
|---|---:|---:|---:|---:|
| .614 Installer 49477802721 / 152314499975, 152314500013, 152314500038 | 479 / 499 / 555 | 110.5 | 76.1 | 520.6 |
| .615 Source 49498151366 / 152381418869, 152381418831, 152381418811 | 455 / 436 / 517 | 108.6 | 77.1 | 486.5 |
| .615 Installer 49500568344 / 152390851416, 152390851481, 152390851233 | 486 / 716 / 867 | 189.5 | 76.8 | 754.3 |

Original job totals from GitHub REST started_at/completed_at, case durations
from each original job log's "Map case … passed · … s" line, duplicated log
echoes deduplicated; separate memory case not confused with functional case.
The estimate swaps two sequential case durations within measured total job
durations; it is **not** a new measured wall time, release critical-path
claim, P95 estimate or billing savings. Runner variation and different
viewport context overhead mean true speed-up needs native A/B and natural
matched cohorts. Worst original map shard was 3/3 in all three sets. A
held-out comparison must report actual unchanged assertions/case inventory,
memory and surroundings results, queue and runner times separately. Keep
the previous grouping if there is no repeatable net benefit. Do not remove
or shorten any gate, watchdog or scheduler.

Source of truth remains actual promoted Stable; this donor is not a release
or a new version reservation. Requalify after the current .615 promotion.
