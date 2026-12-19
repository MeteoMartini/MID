# MID .541 – Source-/Installer-Ausführungsevidenz (Draft)

main=mid-stable=latest/tag v0.9.85.540 9766894b3f65b1158f5656327ebd1654ebf8c1fd; Source 46580787797, Bot 46581918861, Installer 46581982245 success inklusive Katalog.

Original #1056 bb6d1f9306f1dce1bd52a4b918e7664c2213de30; SHA 46581341554, Vitest 46581289078, Doppelbuild 46581289099 success nur für Original-HEAD. Alle zehn Blobs auf synchronisiertem #1056 HEAD b46b7e61d3cc966ab0242368116da2c14af7c9b2 identisch; dort SHA und Doppelbuild success, Vitest durch Folgecommit cancelled. Neuerer HEAD 3b8517a7ef9d43b08fb6777e59bc6d4c9af63be9 mit unabhängiger Planableitung nicht aufgenommen; sein Doppelbuild 46588775306 failure. Neue kombinierte QA auf Ziel-HEAD erforderlich.

Zehn exakte Herkunftsblobs:
- `.github/workflows/chatgpt-pr-gate.yml` `fd6523905697157e0bf297c3d2f64a78a4a51aae`
- `ci/github/workflows/chatgpt-pr-gate.yml` `fd6523905697157e0bf297c3d2f64a78a4a51aae`
- `scripts/lib/regression-execution-observation.mjs` `7232659cf3acbabf97ceb5a6ffd81b81344e48ff`
- `scripts/lib/regression-execution-observation.test.mjs` `8e7a595775f6eb430b1e94a86f864d81183fcef1`
- `scripts/run-regressions.mjs` `3ef54876f7664f023510abbe67174b99c83c8b95`
- `scripts/test-core-regression-isolated-matrix-0985354.mjs` `5cf2e00f5b46dea81b22a910d6936411eb0c6d0f`
- `scripts/test-github-workflow-bootstrap-08263.mjs` `6e04028359958a61828b5dddd8c9dd0c0bd9bbfb`
- `scripts/test-build-parity-0985377.mjs` `5b4a23896c513be2d016fbc4e7bad9f194120bfe`
- `tools/ci/gate-parity-observation.mjs` `4753c2e6323447055e533e3a4e577374ba29129e`
- `tools/ci/gate-parity-observation.test.mjs` `5220fcc9c65b09c812753bbf7117089381c98098`

Zwei byteidentische Source-Workflowspiegel, exakt zwei optionale Timing-Uploads ohne Freigabewirkung, keine Soft-Fail-Freigabe der Tests, kein neuer Trigger/Permission. Bestehende Regressionen und Installer-Slots erhalten. Digest-gebundene ZIP-/Attempt-Validierung und native GET-Adapter bleiben diagnostisch; unabhängige Erwartungs-/Case-Plan-Ableitung, authentifizierte Producer-/Input-Provenienz und tatsächliche Live-ZIP-Abnahme fehlen. Kein A/B-PASS, keine Reuse-/Release-Autorität. Keine Änderungen an produktivem Premerge-Fence, Bot, App, Wetterlogik, Worker oder Paket-Lockfile. .540 cross-spawn 7.1.0 bleibt erhalten. #1056 bleibt Spezialisten-Owner; #526/#983 offen. Vor Ready neue exakte Draft-/SHA-/Review-QA. Rückfallreferenz .540; keine manuelle Stable-Promotion.

Nutzerentscheidung 01.12.2026: nützliche Software-/Sprach-/Runtime-/Framework-/Toolchain-Updates P0 priorisieren; separate gebundene Kompatibilitäts- und Sicherheitsqualifikation, keine ungeprüften Sammelupgrades oder Änderung bestehender Schutzverträge. Bestehende Dependabot-Kandidaten #985/#986/#1057/#837 zuerst prüfen; .541 keine ungeprüften zusätzlichen Abhängigkeiten.
