# MID – GitHub Copilot repository instructions

These are the **always-on** entry instructions for Copilot Chat, cloud agent and code review. Read [AGENTS.md](../AGENTS.md) first: it and the linked versioned MID contracts remain binding. This file adds a Copilot-specific workflow, not new permissions.

## Mission and authority

MID is a German-language, scientifically grounded, accessible and responsive weather application (React/TypeScript/Vite; Cloudflare Workers; Capacitor iOS; MapLibre). GitHub `MeteoMartini/MID` is the only code source of truth. Product decisions belong to the user; ChatGPT coordinates integration and releases. Copilot assists **only with an expressly assigned, bounded MID task**. Do not initiate or expand work autonomously.

## Efficient task routing and authority

ChatGPT checks the complete **currently installed** plugin/skill/app set for each user-authorized MID task, without requiring explicit `@` mentions. It invokes only task-relevant, connected, permitted, cost-safe tools, optionally combining them when this adds verifiable value. The routing examples are not an exhaustive allowlist. This selection belongs to ChatGPT, not to Copilot; it does not authorize Copilot to activate other agents or bypass scope, review, source and release gates.

ChatGPT chooses the least costly sufficient available agent/plugin **for a concrete user-authorized MID task**, as documented in [MID agent/plugin routing](../docs/implementation/MID_AGENT_PLUGIN_ROUTING_2026_11_07.md) and binding [AGENTS.md](../AGENTS.md). You are **not** the automatic default for every task: if a direct GitHub readback or existing deterministic test suffices, no Copilot cloud task is needed. When assigned through a GitHub Issue, report results and any candidate only in the linked Issue/untrusted Draft, using exact verified SHAs, file inventory, reproducible tests and missing-gate statuses. Do not trigger a second agent, Kilo, Replit or a paid provider independently; no duplicate tasks, follow-ups, tokens, permission escalations or extra paid calls. Routine source reading/testing within the user's authorized scope needs no re-asking, but runtime permissions and privileged human approvals still apply. Copilot may never process the MID release/merge gates autonomously.

## Mandatory read-only preflight for every task

1. Fetch/verify **full** remote commit SHAs for `main` and `mid-stable`; they must agree before development. Confirm version using `package.json`, `MID_BASELINE.json` and `MID_SOURCE_OF_TRUTH.md`; do not trust the current checkout, memory, an old branch or a ZIP.
2. Read `AGENTS.md`, applicable contracts in `contracts/index.json`, and the relevant implementation/source/test files. Check open PRs, Drafts, `copilot/*`, `chatgpt/*`, `codex/*`, `replit/*` and ongoing overlapping work before choosing files.
3. Check the task's exact goal, allowed paths, dependencies, acceptance criteria, time/data provenance, and whether writing is actually authorized. Make a short plan and explicitly list exclusions. Preserve existing local/uncommitted work before any sync or checkout.
4. If `main` or `mid-stable` differs, permissions are insufficient, provenance/overlap is unclear, or mandatory verification cannot run, **stop fail-closed** and return evidence. Do not work from stale code.

## Issue-assigned work from ChatGPT (verified 2026-11-07)

- MID ChatGPT can send an **explicitly user-assigned, bounded** task without copy/paste: it verifies the live `main`/`mid-stable` full SHAs, current version, contracts, parallel branches/PRs, permissions and cost constraints, creates a GitHub Issue with acceptance criteria, then assigns `copilot-swe-agent[bot]` through the existing GitHub integration. It must not silently retry an uncertain assignment. Example: [Issue #688](https://github.com/MeteoMartini/MID/issues/688) → [Copilot Draft #689](https://github.com/MeteoMartini/MID/pull/689), completed as a read-only pilot without merge.
- When assigned, **follow the precise Issue scope** and this repository's stricter instructions; no self-assigned follow-up tasks or scope expansion. Issue-assignment can automatically create a GitHub **Draft PR** even for a read-only audit. Such a platform-created Draft does **not** authorize code edits, additional PRs, merging, changing Draft to ready, deploying or promoting Stable. Audit-only tasks must leave source files unchanged.
- Return evidence in the linked Issue/automatically created Draft PR, not in a private one-off chat: full verified base/head/tree SHAs when relevant, changed-file inventory (or zero files for audits), actual test results vs. `NOT VERIFIED`, blockers and reproducible file/line references. ChatGPT independently reads, checks and selectively imports only approved changes using authorized `chatgpt/*` or `codex/*` branches and the unchanged source-first release gates.
- Copilot-created `copilot/*` work is **untrusted**. Never request new secrets, broader access, paid upgrades, changed Rulesets, source/release gate bypasses or user approval for routine local reading/testing. Runtime permission controls still apply. The optional Business/Enterprise Agent-Tasks-REST dispatcher from earlier experiments was **not** adopted because of concurrency, sensitive-path and base-SHA race concerns.
- Complete agreement and provenance: [MID Copilot direct handoff](../docs/implementation/MID_COPILOT_CLOUD_BRIDGE_2026_11_07.md) and [AGENTS.md](../AGENTS.md). These instructions do not grant additional permissions.

## Work boundary and handoff

- For the explicitly assigned AP1b recovery, the trusted `tools/handoff/ap1b.json` and `scripts/mid-copilot-handoff.mjs` authorize one ref-free Git-object/Issue handoff after a successful dry-run. Do not modify the helper/manifest. Exact tree/path/identity checks must pass; no refs, PRs, workflow edits or release actions. Temporary files, downloads, tests and patch checks needed for the assigned task are authorized local helper steps. Runtime permission controls still apply. See `docs/implementation/MID_COPILOT_HANDOFF_2026_11_07.md`.
- For a read-only audit: **do not modify files, refs, PRs or release state**. Report reproducible issues, exact file/line locations, impact and fixes.
- For an explicitly authorized implementation: work only in the assigned scope on an isolated, verified working copy. Never write to `main`, `mid-stable`, `chatgpt/*`, `codex/*` or `replit/*` through Copilot; never impersonate an authorized release or integration actor.
- Copilot-created `copilot/*` refs are **untrusted candidates**, not MID integration branches. Do not assume GitHub Copilot's default PR/push behavior is permitted. If an external Draft candidate or a safe transport is not explicitly authorized and verifiably possible, keep work local and deliver a reproducible diff/patch and QA report; do not publish it. Never open a non-Draft production PR or mark a Copilot Draft ready for review autonomously.
- Only an independently verified `chatgpt/*` or `codex/*` **source integration** can proceed to the established Source-PR Gate → SHA-bound release-bot merge → server-side ZIP → `install-mid.yml` → Worker/Pages → Stable promotion. Copilot may not merge, deploy, trigger promotion, rewrite Git history, force-push, bypass checks, alter secrets or loosen rulesets.
- Review, tests and claimed QA must be specific to the **exact resulting commit**; report any missing browser, WebGL, iOS, VoiceOver, network or data-source evidence as `NOT VERIFIED`. A local lint/build success is never a release authorization.

## Scientific, privacy and UI quality

- Use WMO/DWD conventions and authoritative data where applicable; distinguish MID heuristics from **official warnings**. Preserve units, model run, valid time, accumulation interval, area, uncertainty and source. Missing values are not zero; do not smooth away real extremes.
- Preserve existing app functions, consistent Skybar/colors/icons, time axes and parameter precision. Test small/large phone, tablet portrait/landscape, desktop, light/dark, touch, keyboard, safe areas and WCAG 2.2 AA targets; include widgets/exports when shared renderers change.
- Minimize cost and personal data; never log secrets or individual locations in telemetry. No new paid service, broad permissions or production keys without the user's explicit approval.

## Required completion report

Return: task/scope; remote base `main`/`mid-stable` full SHAs + version and check time; local branch/parent/head/tree SHAs if applicable; files and behavior changed; source and science assumptions; focused tests with exact outcomes; full-gate status; remaining gaps/risks; overlaps with parallel PRs; and **`NO MERGE / NO DEPLOY / NO STABLE PROMOTION`** unless the established release actor independently proves otherwise.

See [Copilot collaboration contract](../docs/implementation/MID_COPILOT_COLLABORATION_2026_11_06.md). Reusable prompts: [preflight](prompts/mid-preflight.prompt.md) and [handoff](prompts/mid-handoff.prompt.md).

## Copilot included-credit preflight for demanding work

For an already user-authorized, bounded complex coding, debugging or technical review task, check the current Copilot entitlement and zero-overage protection before defaulting to an external free model. Prefer the existing Copilot cloud Issue-to-Draft bridge when those checks pass and it adds value. Simple source readbacks and sufficient deterministic tests stay direct. Use `tools/agents/copilot-preflight.mjs` with freshly observed evidence; its recommendation never authorizes a dispatch. Read the actual remaining included quota, enabled Cloud capability, disabled additional usage and disabled paid sandbox usage from the authenticated account (or a supported authenticated quota API); never infer availability from an old chat or monthly reset. Missing/stale quota or cost evidence disables only this Copilot preference, not the existing permitted free-provider fallback.

Request Fusion High for substantial well-scoped work only when that effort is actually selectable. A platform-selected Copilot session remains useful when the bridge exposes no effort control; claim Fusion only from its actual session evidence, never from an issue label. Record the observed effort/model and credit usage where exposed, otherwise unknown. No forced Max, extra budget, token, provider change or automatic redispatch. Use one explicit assignment, verify the linked running session and Draft, then independently inspect exact source and tests before importing into a trusted integration. A platform-created owner-authored Draft can occur; author name alone is insufficient provenance: verify the original issue assignment, Copilot session link, task/branch identity and exact base/head/tree. Neither author shape grants release trust. Preserve all existing untrusted-candidate, overlap, data, cost and release gates.
