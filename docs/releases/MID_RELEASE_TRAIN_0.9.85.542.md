# MID .542 – unabhängiger Prüfplan und geschützte Source-Beobachtung v3

Verifizierte Basis main=mid-stable=latest v0.9.85.541
`aa2b86f256dfba34e5b2d72d9952c54355b99dbf`. #1064 Source46602429094,
Bot46604930213 und Installer46605027551 einschließlich Worker/Pages/Stable/Katalog
sind erfolgreich. Separate Push-Revision46607424230 scheiterte vor einem Browsertest
am Ubuntu-Mirror-/APT-Timeout; genau eine begrenzte Wiederholung fehlgeschlagener
Jobs wurde als Attempt2 gestartet, Ausgang separat nachzulesen.

## Herkunft und Erhalt offener Arbeit

Vorhandener #1056 bleibt Owner und wird auf dieses zusammenhängende Releasepaket
begrenzt. Vollständiger vorheriger HEAD `e62c3e1054af88d440aa5b6593786776a1cd7019`
(Tree `68323e4868d0367d53daeed10a726fe9ec918e50`) bleibt als Parent erhalten;
der zweite Parent ist der vollständige neue Stable. Kein Reset, Rebase oder
Force-Push. Der Integrationsbaum beginnt mit dem vollständigen .541-Stable-Baum.

Selektiver Intake von sieben unveränderten Herkunftsblobs:

| Pfad | Git-Blob |
| --- | --- |
| scripts/regression-execution.mjs | 363f292948a38951ec63099cf7d973f0b6fb9ab4 |
| tools/ci/gate-parity-observation.mjs | 18ededc1e157333ca8367e864dddbc7b848c2a40 |
| tools/ci/gate-parity-observation.test.mjs | 31f95bf487d1fe9f8c812ea01869b1b36910190c |
| tools/ci/protected-source-attestation.mjs | 4512585b899fa0bfbac115cbf45a6bb75f9c661a |
| tools/ci/protected-source-attestation.test.mjs | 47ff7a2946357fe0cc3ef79cb27defb59e5481fd |
| tools/ci/verify-protected-source-pilot.mjs | 709c343144ee1bc6188f4eb867d8d2d87ed1d086 |
| tools/ci/verify-protected-source-pilot.test.mjs | dca42e3bbc26e01445665d26fa0abe63de8941d7 |

Bereits in .541 veröffentlichte Blobs bleiben Stable. Nicht aufgenommen und unter
dem vollständigen Herkunfts-SHA weiter gesichert: Source-Bot-Workflowspiegel,
Premerge-Guard, zusätzliche Sharding-/Release-Train-Gegenproben für diesen Scope.
Diese Broker-/App-Identitäts-/Receipt-/Vorgängerkatalog-Änderungen sind ausdrücklich
kein Teil der .542 und nicht erledigt. Ein späterer Intake muss sie erneut gegen
Stable und die dann aktuellen Verträge qualifizieren. Keine offene Arbeit löschen.

## QA, Grenzen und nächste Abnahme

Herkunfts-QA: Draft/Unit46603104747, SHA46603177993, Doppelbuild46603104693 success.
Frisch auf kombiniertem .541+Intake-Baum lokal Node24.22.3: 173/173 gezielte
Testgruppen und 311/311 Build-Paritätsregression erfolgreich. Das ersetzt keine
neue native Node22-Draft-/SHA-QA oder vollständige reguläre Source-/Installerkette.

Keine Workflow-/Trigger-/Berechtigungs-/Bot-/Installer-/Lockfileänderung. Kein
Build-Reuse, keine Freigabe aus Metadaten oder historischem PASS. Der normale
geschützte manuelle Attestierungspilot kann v3 erst nach normaler Stable-Promotion
ausführen; echte Signatur, getesteter Merge-Snapshot und unabhängige Installer-
Evidenz bleiben bis zum tatsächlichen Nachweis offen. #526/#983 nicht schließen.

Restschätzung ab .541: **5–8 vollständige Architektur-Releases einschließlich
.542**, abhängig von Live-Qualifikation, operativer Mitigation/atomarer Reservierung,
Build-once und produktiver A/B-Abnahme. Kein fester Versionsanspruch, keine
künstlichen Veröffentlichungen für Statistik. CI-Versuche sind keine zusätzlichen
erfolgreichen Release-Builds. Rückfallreferenz bleibt .541; keine manuelle Promotion.
