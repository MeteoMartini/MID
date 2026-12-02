# MID .544 – P0 App-Token-Action 3.4.0

main=mid-stable=latest/tag v0.9.85.543 ceab5be6568d3c71fea065a5bac679b9d08b3315; Source 46624345925, Bot 46626091578, Installer 46626193048 success inklusive Katalog.

Original #986 4d0c40d9f84e946ee1eef6c77debf5e388c6a89d; bestehender QA-Draft #1067 b8cb737acc0238604380bfed3c9506f2aa0b222f mit SHA 46611843499, Vitest 46611792074 success; keine Übertragung dieser Ergebnisse auf neuen HEAD. Acht Code-/Testblobs exakt als Pin-only-Diff auf .543 nachgewiesen; vollständiger alter HEAD als erster, Stable als zweiter Parent erhalten.

- `.github/workflows/agent-source-release.yml` `e2fa9bf14a885ddd9300bc261db754a3c2928a77`
- `.github/workflows/install-mid.yml` `09909adfdfaad0256f6580e3ca0044fa9b8c4c31`
- `.github/workflows/widget-export.yml` `210691a5e5fd0f14903f3b692ad3caf00ce2271c`
- `ci/github/workflows/agent-source-release.yml` `e2fa9bf14a885ddd9300bc261db754a3c2928a77`
- `ci/github/workflows/install-mid.yml` `09909adfdfaad0256f6580e3ca0044fa9b8c4c31`
- `ci/github/workflows/widget-export.yml` `210691a5e5fd0f14903f3b692ad3caf00ce2271c`
- `workflow-patches/install-mid.yml` `09909adfdfaad0256f6580e3ca0044fa9b8c4c31`
- `scripts/test-widget-export-automation-0985178.mjs` `6f2e40724e97a3c39b20515b05d741dc516fa669`
- `docs/implementation/MID_APP_TOKEN_UPDATE_2026_12_01.md` `53936040770b416865e3ca5fc873d408b3b3b065`

Offizielle Quelle https://github.com/actions/create-github-app-token/releases/tag/v3.4.0; direkter Tag auf f418cff399f7aef4c2f0ad47e25ca7a6abbdd6fc, action.yml beide Versionen Git-Blob c6c0f6074eeb552190447ef423cf5eeb2aff4d23. Exakt alter SHA 64ab729a6294000f5aa4a4bc0b73d1f32bc45510 gegen neuen SHA in allen sieben Workflowdateien und einem bestehenden Regressionstest ersetzt, Restbytefolge unverändert. Kein neuer Token-/OIDC-/Scope-/Permission-Pfad. P0 #1065; #986 bleibt bis vollständiger Promotion und exakter Scope-Verifikation offen. Keine rückwirkende Katalogmutation .542. Neues Zielnotes schema:1; neue exakte Draft-/SHA-/Review-/Source-/Installer-/Worker-/Pages-/Stable-QA. Rollback-Referenz .543. Widget-Publikation separat real nachweisen, kein Testpass erfunden. #1069 disjunkter QA-Draft ohne Target bleibt erhalten; #526/#983 offen. Node-Security- und Capacitor-Upgrades separat priorisieren.
