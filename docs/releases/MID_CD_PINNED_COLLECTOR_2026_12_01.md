# Continuous Delivery: Git-plan and execution-collector qualification

Verified released base: v0.9.85.540, main = mid-stable =
`9766894b3f65b1158f5656327ebd1654ebf8c1fd`. Existing specialist Draft #1056
parent `7ce2bdb5fc630bd06323ca5bb60c0c7e057a3170` is preserved. The sole productive
candidate is #1064 (.541), head `2451cd9ba11dcb31fcfe1fe678397262657cda60`,
Source run 46602429094. Its completion and promotion must be read back separately.

## Concrete change

`collectPinnedExecutionEvidence` connects the existing immutable Git-object plan
derivation directly to the existing attempt-bound archive collector. Downloaded
reports and caller-provided `expected` arrays cannot supply their own expectations.
Invalid Git pins stop before API reads/downloads. A successful result binds the
Git-derived test inventory, execution-plan digests, workflow blob and checkout tree
to all ten digest-checked timing archives, followed by complete metadata readback.
Any archive/report mismatch or final drift returns HOLD without partial slots.

This remains diagnostic. Event/snapshot pin provenance, authenticated producer,
case-plan/input parity, cryptographic signature, reuse, release and write authority
are explicitly unverified/false. Installer restored-snapshot semantics still need
separate qualification. No workflow, trigger, permission, token, release target,
reservation, scheduler or production path is changed.

## Validation and limits

Local Node v24.22.3: 173/173 Node test groups pass across gate-parity-observation,
protected-source-attestation and verify-protected-source-pilot. The existing real
Git fixture contains all 1101 registered regression names. Added bridge checks
cover source and installer, all ten ZIPs, forged report file digests with valid ZIP
digests, caller expectation substitution, invalid merge pins before transport,
and final metadata drift. Candidate fixture scripts throw if executed; the planner
only inspects Git bytes. This is neither a Node 22 production check nor live GitHub
ZIP/signature/A-B acceptance. Fresh exact-head native Draft/SHA/build QA is required.

## Architecture disposition and remaining release estimate

| Work package | Verified disposition | Exit evidence still required |
| --- | --- | --- |
| Diagnostics, broker/wakeup/catalog and review budget | Released components; .540 installer 46581982245 succeeded | Continue exact release readback |
| Execution reports and archive collector | .541 Source gate running | Complete source, bot, installer, Worker/Pages, Stable/catalog and live archives |
| Independent Git plan and protected observation v3 | Existing #1056 native QA; new bridge locally tested | Final combined native QA and selected normal release intake |
| Cryptographic live qualification | Open | Protected signer plus independent Sigstore verifier and actual tested snapshot binding |
| Operative review mitigation | Partial; no autonomous fix authority granted | Trusted halt receipt, bounded authorized fix/intake and race cases |
| Atomic release/retry reservation | Open | Single-writer lease/reservation and concurrent/retry failure proof |
| Build-once reuse | Open | Proven producer/consumer equivalence and preserved deployment-specific gates |
| Productive A/B acceptance | Open | Representative identical-tree runs, full production gates and measured resource/latency evidence |

Planning range from .540: **6–9 complete architecture releases including .541**;
4–5 only if independent compatible changes can be safely bundled after native QA.
This is not a fixed version reservation or completion promise. Failed CI attempts
are not additional completed release builds. No artificial releases for statistics.
Keep #526 and #983 open until their full acceptance evidence exists.
