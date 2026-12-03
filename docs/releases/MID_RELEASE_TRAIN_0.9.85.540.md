# MID .540 – Review-Halt- und Budget-Evidenz (Draft)

main=mid-stable=latest/tag v0.9.85.539 b9644b1c29ab1ac9a57cd61ab723dce24c77e5a4; Source 46487560495, Bot 46489692527, Installer 46489809772 success inklusive Katalog.

Original #1056 2c015e4229e2c079cec8140f311054d0b8bddac0; SHA 46489418541, Vitest 46489342247, Doppelbuild 46489342263 success nur auf Original-HEAD. Neue kombinierte QA erforderlich.

Exakte sechs Herkunftsblobs:
- `tools/ci/review-halt-receipt.mjs` `9ac9d3b6fd2e2b634ededced43458da3951b87b4`
- `tools/ci/review-halt-receipt.test.mjs` `bb5ab0b4537da41bbcd63e1ffbeb242eaf89493c`
- `tools/ci/review-halt-consumer.mjs` `d5baacc9a38a3861e7c2da26b8069f5c0ed71b66`
- `tools/ci/review-halt-consumer.test.mjs` `67bbca10f8bef8d256edb9cada048048bd7ff5c8`
- `tools/ci/review-mitigation-budget.mjs` `8ff58e4fe8d2687fe53472a6497d9299da2de197`
- `tools/ci/review-mitigation-budget.test.mjs` `0c617b5e31c229dbce08e2dff4c1384c181113e2`

Keine Überschneidung mit den fünf Pfaden von #1024. .539-Katalogvalidator unverändert. Drei zusätzliche Testimporte, kein Ersatz vorhandener Regressionen. Die Consumer-Fixtures testen echte synthetische ZIP-Bytes und injizierten Fresh-Guard; kein tatsächlicher produktiver Halt-Receipt nachgewiesen. Der bestehende produktive Guard und Bot-Workflow bleiben unverändert und stellen die vom Consumer verlangten neuen Receipt-Felder/Artefakte noch nicht bereit: positive Live-Evidenz bleibt deshalb gesperrt. Kein Workflow aktiviert, keine zusätzlichen Rechte, kein atomarer Lock, keine Inferenz oder Schreib-/Releaseautorität. #1056 bleibt Spezialisten-Owner, #526/#983/#1024 offen. Vor Ready neue exakte Draft-/SHA-/Review-QA und reguläre vollständige Releasekette. Rückfallreferenz .539; keine manuelle Stable-Promotion.

## P0-Security-Korrektur 01.12.2026

Source 46579681247, Job 142410795211, `npm audit --audit-level=high` blockiert durch cross-spawn 7.0.6 (GHSA-ghv9-86vm-4v8m/CVE-2026-137199), daneben fünf moderate Befunde. Herstellerrelease 7.1.0: https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.0; Originalregistry https://registry.npmjs.org/cross-spawn/7.1.0 HTTP 200, exakter Git-HEAD 515dc55a97592a3d96745b8ed47d084baff00f1f mit annotiertem Tag abgeglichen. Nur drei Werte im einzigen transitiven Lock-Eintrag (version, resolved, integrity) ersetzt, verifizierte Registry-SRI; unveränderte Elternrange ^7.0.3, Abhängigkeiten, Engines und Lizenz. Kein npm audit fix --force, keine Policy-/Gate-Änderung. Neuer exakter Draft-SHA mit npm ci, SHA-/Regression-QA, danach vollständigem Source-Audit und allen Releasegates qualifizieren. Moderates Restrisiko separat bearbeiten; kein PASS vor Ergebnissen.
