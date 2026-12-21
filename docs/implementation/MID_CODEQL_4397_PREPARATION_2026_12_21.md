# CodeQL 4.39.7 · kohärente Sicherheitsvorbereitung

## Requalifikation auf tatsächlich promovierter .655

Main = mid-stable = Tag fb649932b5598e84f420f1a77642c7b15fd99c88, Tree91cbf068811fe0affb816746c0eb93a413ef40a2. Installer50849688185/1 und Katalog491549762 vollständig erfolgreich; Liveversion655 separat gelesen. Der gesamte promovierte Baum einschließlich R4, Skybar-Zeitachse und Altlastbereinigung bleibt erhalten. Alle zehn vorhandenen CodeQL-Zielpfade sind in .655 bytegleich zur ursprünglichen .654-Basis; genau derselbe geprüfte Pin-/Sync-/Testdelta wird übertragen. Dieser neue Head benötigt eine frische exakte native Draft-Abnahme; 50847562711/1 bleibt historische Vorgängerabnahme.

Die ursprüngliche .655-Nachabnahme50853030364/1 scheiterte vor Signierung im GET-only-Produzenten156954767800 an HTTP409 beim exakten Mergecommit a2e258d3a74a4134e4ee4b41a0826641ac39b7d7. Der unveränderte Commit ist danach lesbar; Verifier und Controller wurden übersprungen. Dieser fehlgeschlagene Ursprung erfüllt keine erfolgreiche Empty-pass-Lane. Kein Retry, Target, Queue, Ready, Claim oder alternativer Publisher aus dieser Vorbereitung. Abgegrenzte vertragliche Recovery bleibt unter #526 offen. Kein Autoritätswechsel durch diesen Dokumenteintrag.

## Ursprung und Umfang (historische Vorbereitung auf .654)

Verifizierte promovierte .654: fc4e18a20cdc28ec8cb3fb8c2c042aa53add6be6, Tree 29427736f0146bb3597ba282bbb2ca0ece89491c. Der einzige produktive Train ist .655/#1303 am eingefrorenen Head 5e435d3e7f97442d0b898a3d9d6866760c5056c8. Diese Vorbereitung besitzt kein Target und keine Queue-/Ready-/Merge-/Releasefreigabe. Der andere Vorbereitungsschwerpunkt ist #1304 Umfeld-Latenz.

Vorhandene Dependabotdonoren #1291 (769f8fd29d063d3809db1eae41838d7d4f8de8eb) und #1292 (01bf2186a4aa5884be4262b510702d0d26c08635) verändern jeweils nur einen installierten CodeQL-Einstieg. Ein solcher Einzelmerge würde die kanonischen Spiegel und den Sync-Generator inkonsistent machen. Deshalb genau ein kleiner kohärenter vertrauenswürdiger Kandidat für beide Einstiege, beide Spiegel, Generator, bestehenden Pin-/Regenerations-/Maintenance-Vertrag und aktuelle Dokumentation. Keine übrigen Actionupdates bündeln.

## Unabhängig gelesene Primärquelle

Offizielle Veröffentlichung vom 14.12.2026: https://github.com/github/codeql-action/releases/tag/v4.39.7 . Sie beschreibt GHSA-r4rr-x8p7-qv2x und das Standardbundle 2.27.7 einschließlich GHSA-xxjw-29hm-5vc9. Das offizielle annotierte Tagobjekt faf3e3d1797bc5b1e86869552ce4a683cbc8d678 zeigt auf Commit 536ab0cf61cdc964bbc218ac93b5274e7c297b2c, genau wie beide Donoren. Das Tag ist unsigned. Hier kein neuer Signatur-, Exploit- oder Leistungsnachweis.

Der tatsächliche MID-init-Schritt verwendet javascript-typescript, build-mode none und security-extended ohne zusätzliches tools- oder registry-/external-repository-token-Input. Runner, Jobrechte, Trigger, maximale Laufzeit, Checkoutbindung und Query-/Kategorieparameter bleiben bytegleich. Kein App-/Lockfile-/Version-/Budget-/Datenautoritätswechsel und keine neue Berechtigung. Der bisherige Pin bleibt nur in ausdrücklich historischen Dokumentabschnitten als Evidenz erhalten.

## Abnahme und Abschluss

Vorhandene CodeQL-Dualpin-, Workflowgrenzen-, Maintenance-, Generator-Idempotenz- und Spiegelprüfungen müssen am neuen Kandidaten bestehen. Alte Sollpins werden auf die unabhängig gelesenen Originalwerte fortgeschrieben; keine Assertion, kein Inventareintrag und kein negativer Prüfzweck entfällt. Lokale Runtime und tatsächlich ausgeführte Prüfungen im PR ausweisen; native Node22-/Draft-/Browserimage-/Source-/A-B-/Signer-/Consumer-/Originaldaten-/Produktions-/Deploy-/Stablegates bleiben getrennt erforderlich.

Nach tatsächlicher .655-Promotion neu von genau dieser Stable integrieren, alle Stable-Dateien erhalten und vollständige exakte kombinierte QA samt aktuellen Review-/Ref-/Ruleset-/Queue-/Claimgates führen. Erst dann darf die bestehende Leit-Integration genau einen kanonischen Nachfolger anschließen. Kein zweiter produktiver Train, kein neuer Scheduler, kein Retry alter Claims oder Producer. Donoren #1291/#1292 erst nach belegtem tatsächlichem Transfer und produktiv erfolgreicher CodeQL-Analyse schließen; #1065 behält die übrigen Toolchain-Restaufgaben.
