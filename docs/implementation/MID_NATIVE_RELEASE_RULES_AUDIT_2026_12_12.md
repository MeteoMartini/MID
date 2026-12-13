# Aktive Release-Regeln: Audit und Konsolidierung

Basis: promovierte v0.9.85.605, Main = mid-stable a5d9d4606a8ee954ce418fd4ba75f737d088ad2e, Tree ee58f63b858e9fd5a203a0620a758b9170fdc698. Auftrag: gemeinsamer nativer Ablauf, echte automatische Nachfolgeraktivierung und natürliche Langzeitmessung müssen in allen aktiven Regeln konsistent gelten. Dieses Paket ist ein unpromovierter QA-Kandidat; es reserviert keine Version und erzeugt keinen Release-Target. Selektiv in den nächsten echten Produkttrain aufnehmen, kein alleiniger Governance-Release.

## Bindung und Prüfgrenze

Die Registry bindet alle 38 aktiven Fachverträge an genau einen kanonischen Releasevertrag. Deren Fach-, Kosten-, Rechte- und Sicherheitsregeln bleiben unverändert. `releaseGovernance` inventarisiert zusätzlich 14 tatsächliche Agenten-/Projekt-/Vertragseinstiege. Die vorhandene Registry-Prüfung prüft vollständige Root-Erfassung, eindeutige IDs/Pfade, Version, Existenz der Einstiege, tatsächlichen zentralen Verweis und die konkret gefundenen veralteten unbedingten ZIP-Ketten. Dies ist ein Schutz gegen bekannte Governance-Regressionen, kein Beweis beliebiger semantischer Widerspruchsfreiheit.

Unbedingte alte ZIP-Vorgaben wurden im Replit-Handoff und Plugin-Routing korrigiert; im älteren Agent-Release-Vertrag ist der Legacy-Pfad keine heutige Vorgabe mehr. Rollen und Trust Zones bleiben unverändert. Ein früherer .604-Postfehler wird nicht gelöscht: die gesondert erfolgreiche .605-Postabnahme und deren NO_QUEUED_SUCCESSOR sind davon getrennt. Tatsächlicher Ready-Claim und mindestens zehn natürliche vergleichbare Releases bleiben offene Nachweise.

Historische Release-/QA-/Recovery-/ZIP-Dokumente behalten ihre Originaltexte und damaligen Identitäten. Sie erteilen keine heutige Releaseautorität. Runtime, Transportpolicy, installierte und kanonische Workflowspiegel, Branchschutz und Claims werden durch dieses Paket nicht geändert. Die bestehenden acht Rulesets sind aktiv; getrennte klassische Branchschutzendpunkte sind connectorseitig nicht vollständig einsehbar. Keine Schutzänderung oder neue Rechte.

Die bestehende Leitautomation wurde separat auf den realen .605-Betrieb sowie die zwei fortlaufenden Restaufträge aktualisiert und exakt zurückgelesen (bestehendes #526, Kommentare 7660453783/7660519233). Zeitplan, Rollen, Modelle, Umgebung und Trigger unverändert. Diese Repository-Konsolidierung ist erst nach regulärer Promotion normativ. Verbindlichkeit nicht aus Draft-QA ableiten.

## Aktive Einstiegspunkte

- `AGENTS.md`
- `MID_CHATGPT_GITHUB_CONTRACT.md`
- `README.md`
- `contracts/README.md`
- `MID_REPLIT_HANDOFF_CONTRACT.md`
- `replit.md`
- `.github/copilot-instructions.md`
- `.github/agents/mid-auditor.agent.md`
- `.agents/skills/mid-handoff/SKILL.md`
- `.kilo/skills/mid-handoff/SKILL.md`
- `docs/misc/MID_AGENT_RELEASE_CONTRACT.md`
- `docs/implementation/MID_AGENT_PLUGIN_ROUTING_2026_11_07.md`
- `docs/implementation/MID_CANONICAL_RELEASE_ENTRY_2026_11_08.md`
- `docs/releases/MID_GIT_NATIVE_RELEASE_V2_MIGRATION.md`

## Alle aktiven registrierten Fachverträge

- `MID_24H_PROFILE_STORY_AXIS_CONTRACT.md`
- `MID_APPLE_PRIVACY_PERMISSION_CONTRACT.md`
- `MID_APPLE_PUSH_BACKGROUND_CONTRACT.md`
- `MID_CHATGPT_GITHUB_CONTRACT.md`
- `MID_COST_GOVERNANCE_CONTRACT.md`
- `MID_CROSS_PLATFORM_CONTRACT.md`
- `MID_DWD_RUC_PIPELINE_CONTRACT.md`
- `MID_EVENT_LIFECYCLE_STARTUP_CONTRACT.md`
- `MID_EVENT_RECOMMENDATION_CONTRACT.md`
- `MID_FORECAST_CONSISTENCY_CONTRACT.md`
- `MID_HYPERLOCAL_ANALYSIS_CONTRACT.md`
- `MID_HYPERLOCAL_DOWNSCALING_CONTRACT.md`
- `MID_IOS_26_27_DESIGN_CONTRACT.md`
- `MID_IOS_RESUME_LOCATION_CONTRACT.md`
- `MID_KNMI_HARMONIE_EPS_CACHE_CONTRACT.md`
- `MID_KNMI_HARMONIE_EPS_DECODER_CONTRACT.md`
- `MID_KNMI_HARMONIE_EPS_WORKER_CONTRACT.md`
- `MID_LOGO_ASSET_CONTRACT.md`
- `MID_MODEL_SOURCE_CONTRACT.md`
- `MID_MOSMIX_FRESHNESS_CONTRACT.md`
- `MID_NAVIGATION_BOTTOM_BAR_CONTRACT.md`
- `MID_NOTIFICATION_RELIABILITY_CONTRACT.md`
- `MID_PARAMETER_COLOR_CONTRACT.md`
- `MID_PARAMETER_DISPLAY_PRECISION_CONTRACT.md`
- `MID_PRECIPITATION_INTERVAL_CONTRACT.md`
- `MID_PRECIP_PICTOGRAM_SNOW_DEPTH_CONTRACT.md`
- `MID_REPLIT_HANDOFF_CONTRACT.md`
- `MID_RUNTIME_LIFECYCLE_OFFLINE_CONTRACT.md`
- `MID_SOLAR_SYMBOL_CONTRACT.md`
- `MID_SOURCE_AUDIT_CONTRACT_0.9.84.75.md`
- `MID_STATE_INTEGRITY_CONTRACT.md`
- `MID_TRAVEL_CENTER_FORECAST_FUSION_CONTRACT.md`
- `MID_TYPESCRIPT_7_COMPATIBILITY_CONTRACT.md`
- `MID_UI_ARCHITECTURE_CONTRACT.md`
- `MID_UPDATE_STARTUP_RECOVERY_CONTRACT.md`
- `MID_WARNING_HYBRID_CONTRACT.md`
- `MID_WEATHER_REGIME_COLOR_CONTRACT.md`
- `MID_WORKER_AUTO_DEPLOY_CONTRACT.md`

## Tatsächliche lokale Prüfungen

- `node scripts/test-contract-registry-0985127.mjs`: PASS, 38 aktive Verträge / 14 Einstiegspunkte.
- `node scripts/test-chatgpt-github-write-contract-098510.mjs`: PASS.
- `node scripts/test-cost-governance-contract-095337.mjs`: PASS.
- Zwei isolierte Mutationen des echten Replit-Einstiegs: fehlender kanonischer Verweis und erneut verpflichtende server-side-ZIP-Kette werden jeweils gezielt vom Registrytest verworfen; Originaldatei anschließend wiederhergestellt, Registrytest erneut PASS.
- `git diff --check`: PASS. Keine lokale Build-, Browser-, Geräte-, Signatur- oder Release-Neuabnahme daraus.

## Integration

Bestehender Owner #526. Überschneidung mit #1161 im Plugin-Routing selektiv auflösen, additive Copilot-Präferenz erhalten. Keine anderen Fachbranches überschreiben. Nach tatsächlicher neuer Stable sämtliche Deltas erneut abgleichen; gemeinsame Draft-/Source-/A/B-/Review-/Installer-/Postgates gemäß dann promoviertem Vertrag. Kein Ready, Queueeintrag oder Publisher aus diesem Audit.
