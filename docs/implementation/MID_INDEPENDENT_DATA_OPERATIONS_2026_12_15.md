# MID independent data operations and reference audit

This procedure implements the promoted independent-data contract. Live protected
refs, the versioned publisher authority and original run/attempt evidence decide
the actual operating state. A historical document or this procedure alone does
not activate a publisher, grant access, qualify data or authorize a rollback.

## Production ownership

| Component | Current authority and boundary |
|---|---|
| Application | `MeteoMartini/MID`, promoted `mid-stable`; Source → SHA-bound Bot → git-tree transport → signed Installer and ten executing consumers → required Worker/Pages gates → Stable → catalogue. |
| Native Full/Fast production | Protected `MeteoMartini/MID-Data/main`, `.github/workflows/produce.yml`; exact reviewed publisher pin and a separately recorded promoted MID science checkout. |
| Data publication | MID-Data `publish.yml`, one `mid-data-pages` lease; original artifacts, Python/JS bytes and records, freshness, decoder fence, atomic Pages publication, complete public-byte and browser readback. No application build or MID ref write. |
| GitHub schedule and recovery | MID-Data `produce.yml` and `mid-ruc-schedule-watchdog.yml`; existing Full/Fast windows, enabled with the repository variable `MID_DATA_PRODUCTION_ENABLED=true`. |
| External recovery | Existing Cloudflare `mid-ruc-schedule-watchdog`, existing `*/10 * * * *` cron; reviewed MID-Data watchdog source and exact `GITHUB_PUBLISHER_SHA`. No second Worker or cron. |
| Publisher authority | MID `contracts/ruc-data-publisher.json`; the qualified repository and exact protected publisher SHA also bind the Worker. Neither the delivery schema nor a mutable variable substitutes for that authority. |
| Public data | `https://meteomartini.github.io/MID-Data/`; same-origin compatibility access at `https://www.midwx.app/ruc/`. The proxy permits only qualified read-only paths and rejects redirects, foreign origins and arbitrary query forwarding. |

Application and data keep separate Pages targets and leases. A data update does
not wait for idle application Main and does not invalidate an application build.
A changed promoted decoder still requires genuine compatibility readmission.
Full/Fast remain separate model products; publication preserves admitted original
bytes, exact UTC/interval/field semantics and explicit Missing. The established
four-hour freshness, five-minute future tolerance, 900 MB data and 950 MB site
ceilings remain unchanged. Expired data is unavailable, never a new zero value.

## Cutover and retirement

1. Re-read protected MID Main/Stable and MID-Data Main, applicable contracts,
   publisher authority, concurrent runs and current Cloudflare deployment.
2. Authenticate original native Full and Fast production on promoted science;
   verify artifact IDs/digests, original seals/signatures, complete independent
   Python/JS admission, public bytes, old/new clients and real browser readback.
3. Use only the existing GitHub and Cloudflare controls. Confirm the exact
   repository-variable value, unchanged cron, reviewed Worker version, actual
   recovery/no-op decisions and original target runs. An enabled workflow or a
   successful empty job alone is not replacement-coverage evidence.
4. Only with verified replacement coverage disable the old MID production
   workflows `345121594` (`mid-ruc-preprocess.yml`) and `346022357`
   (`mid-ruc-schedule-watchdog.yml`). Re-read their actual states and any residual
   runs. Retain the source and immutable originals. Do not disable read-only
   observers or archives by turning off their shared historical feature flag.
5. Align any retained MID publisher-variable mirror with the promoted authority;
   it does not authorize reactivating legacy production. Update the existing
   coordination handoff and automation content without changing cadence, roles,
   budgets, permissions or enabled watches. Preserve historical checkpoints as
   evidence, explicitly superseded for current execution.

Distinguish a live executing residual from a stale GitHub queue record. Record
the original record, jobs, cancellation response and actual state separately;
never claim successful cancellation when GitHub rejects it. Workflow retirement
does not rewrite historical run status or grant replay authority.

The existing watchdog token needs only Actions read/write and Metadata read for
the specifically selected repository. Expanding its selected repositories is a
separate explicit user decision; no new token, account permission, code-write
right, paid product or broad installation is implied by cutover.

## Remaining-reference classification

| Reference family | Disposition and reason |
|---|---|
| `MID_INDEPENDENT_DATA_PLANE_CONTRACT.md`, central release policy, AGENTS, ChatGPT write contract and README | Current production ownership and the staged/historical distinction must agree. All registered domain contracts continue to use the central release policy; there is one application train. |
| `tools/ruc/independent-data-repository/` | Reviewed MID-Data source mirror, not a second deployed publisher. Verify its entire Git tree against the pinned target before importing or changing it. |
| `tools/ruc/cloudflare_schedule_watchdog/` | Legacy source retained for original deployment/recovery evidence. The native watchdog is the corresponding MID-Data source, not a rewritten legacy identity. Do not deploy the legacy directory in independent mode. |
| `prepared_snapshot.py`, `select_ruc_resume.py`, `ruc_resume_preflight.py`, legacy OIDC proof and Pages-baseline resolvers | Preserve authenticated legacy artifact/job/issuer identities and exact historical exceptions. They cannot be renamed into native MID-Data producers. Native Full authenticates its own original repository/workflow/attempt separately. |
| Conservative scientific fingerprint | The legacy workflow source and pipeline contract remain hashed provenance inputs even after production retirement. This is not a scheduling dependency. Never remove an input merely to reuse an old artifact. A changed fingerprint requires genuine new qualification. |
| Read-only DWD availability observer and evidence archive | Retain their existing schedule, lineage checks, sample provenance and honest missing/censored status. They neither calculate nor publish data. Historical MID watchdog wake-ups are additional old wake-ups, not authority to restore a retired producer. |
| Native DWD/codec/contour, prepared-snapshot and joint-site QA workflows | Retain qualification and historical product-boundary checks. Their old workflow-name fixtures do not authorize a new production scheduler or an application-site data write. |
| Release-resource observation and exact Pages/Installer profile allowlists | Preserve fail-closed historical profile/claim/signature checks. Unknown or changed profiles stay HOLD; a data repository is not silently treated as an application run. |
| Cost-gated Cloudflare R2 bootstrap | Unrelated optional storage preparation; not the external schedule Worker. No R2 activation or cost/right change is part of independent Pages operation. |
| `ci/github/`, active workflows and staged profiles | Maintain canonical/active mirror equality through the existing synchronizer when changing a workflow. Preserve staged and original historical profiles; do not make a blanket text replacement of old producer names, SHAs or leases. |
| Existing PR #1201 selector-stdout preparation | Separate unpromoted source work. The production publisher already has its reviewed stdout adapter. A preparation branch does not reserve a version or authorize a second release; do not close it without verified Stable transfer. |

## Recovery and subsequent releases

Read before retrying. An ambiguous dispatch, consumed claim or successful Pages
deployment never authorizes another POST. The existing read-only data-verification
workflow can recheck an authenticated original deployment; it cannot redeploy it.
An actual data rollback requires the exact currently active Full/Fast identities,
the authenticated original unexpired archive, compatible promoted science,
original issuer validation and all ordinary byte/freshness/budget gates. Do not
roll back data by restoring an old application shell or replaying an Installer.

Every subsequent application release retains the full existing release chain and
the real same-origin data admission before omitting RUC from app artifacts. A
conservative science-fingerprint change, including a hashed contract change, must
be followed by original data qualification on the newly promoted source. Record
actual runs/attempts and keep old evidence intact; never relabel an old seal.
Missing device/SLO/latency-cohort evidence stays explicitly unverified or n/a.

Runtime acceptance is recorded separately in
`docs/evidence/MID_DATA_OPERATIONS_CUTOVER_2026_12_15.json`; its observations do not
grant execution or release authority.
