# MID .531 – gemeinsamer vorbereiteter Meteorologie-Train

Owner bleibt #1046 (historischer Branchname .528). **Autorisierter Ready-Leit-Kandidat .530→.531; Veröffentlichung ausschließlich nach vollständiger Gate-Kette.**

## Provenienz und Scope
- Stable .529 ccc52892029f5e198ba950c4a34b377a223466f3; bisheriger Owner df52b51626b2812a00da6152a1f17699cb604129 bewahrt; Temperatur-Ergänzung 6e9cc54c3568f7a2a59b10b58c703b76fa6b940e als Parent; Hintergrund-/Cache-Paket #1048 3112b92d68d9a389a166f15fe90526623d71bcd3 als zweiter Parent. Sieben exakte geänderte Originalblobs (2 + 5), plus aktualisierte Notes/Plan. Alle Originalmodi 100644. Kein alter Vollbaum über Stable; .530-Delta ist nach Pfadinventur disjunkt.
- #1046 Draft 46149632947/SHA 46149662431, #1048 Draft 46178288474/SHA 46178314848 auf Original-Heads erfolgreich. Temperatur-Handoff 64/64 isolierte Tests, 6000 Gegenproben laut Originalkommentar; neuer kombinierter Runner/Review erforderlich.
- weather.ts exakt aus den vier kanonischen Fragmenten; keine alte Gesamtdatei über weitere Fragmentänderungen schreiben. #1027/#745/#914 bei Aktivierung erneut semantisch abgleichen. #1049 (ICON-Cutover 30.11.) separat dringlich qualifizieren; keine unbestätigte Providerantwort als freigegeben behandeln.

## Aktivierung und Abnahme
1. .530/#1044 bleibt einziger produktiver Train. Nach vollständiger Stable-/Katalog-Promotion erneut Main/Stable/Version/Baseline/SoT/Verträge/Rulesets/Rechte/Parallel-PRs prüfen; gesicherten .531-HEAD bewahren und nur verifiziertes Delta auf frische Stable-Basis übernehmen.
2. Erst dann endgültiges Release-Target .530→.531 setzen; vollständige kombinierte Draft-/SHA-/Review-QA, Modul-/TS-/Kanonik-/Niederschlags-/Hyperlokal-/Browserregressionen; regulärer Source-Gate → SHA-Bot → Server-ZIP → Installer → erforderliche Worker/Pages → Stable/Katalog. Keine Übertragung alter grüner Checks. Physisches iOS/VoiceOver separat.
3. #1046/#1048 erst nach vollständiger Veröffentlichung und Scope-Nachweis schließen. #1045 behält tatsächliche Feld-/Modelllauf-/Intervall-/Stationszeitprovenienz, Thermodynamik und empirische Skill-Qualifikation; #914, #745 und #405 nicht automatisch schließen. Bei Drift oder Regression fail closed, bestehende Stable bleibt maßgeblich; kein Bypass, Force-Push, zusätzlicher Publisher oder paralleler Ready-Train.

## Kombinierte QA-Korrektur
Run 46198242267 / Job 141144265533: 798 passed, 1 failed, 3 skipped; gezielte Regressionen erfolgreich. Reproduzierter Fehler im UTCI-Caller: null → 0 °C. Guard für alle vier erforderlichen numerischen Zustandsfelder; bestehender apparent-Wert und Provenienz bleiben bei fehlender Eingabe erhalten, gültige Null bleibt zulässig. Originaltest unverändert plus 33 neue Fälle. Neue kombinierte Runner-QA auf korrigiertem HEAD erforderlich; keine grüne Freigabe aus altem Run.

## Aktivierungsnachweis 29.11.2026
- Stable/main/latest/tag .530 `1e1ddd0e412b72e138530b4146257725ccedda69`; Source 46235943522, Bot 46237187613, Installer 46237228790 einschließlich Worker/Pages Versuch 2/Stable/Katalog erfolgreich. #1042 und #1047 vollständig übernommen und geschlossen, Restumfang bleibt offen.
- Vorheriger gemeinsamer HEAD `a9600d23d294659fb3286e607d8c9e0d18aeeb06`: 832 passed, 3 skipped, gezielte Regressionen und SHA-Prüfung grün. Vollständiger .530-Baum als Basis; alle zehn Delta-Pfade unverändert gegenüber .529. Alter HEAD als erster Parent, neuer Stable als zweiter Parent, kein Force-Push. Neue kombinierte Draft-QA erforderlich.

## Review- und Source-Nachweis 29.11.2026
- Exakter .530-basierter HEAD c878338b85d08598457782e7f7428d2306642987: Draft 46241238323 (837 passed, 3 skipped), SHA 46241267524 success. Source 46241503841 failure: Heavy-browser-state 141279113402 APT-Timeout Exit 124, kein Browserergebnis; neun andere Core/Heavy-Gruppen sowie Source-Kern grün.
- Sechs Reviewbefunde: Autorisierung/PR-Metadaten aktualisiert, externe Release-Inhalte erst mit bestätigter Veröffentlichung, historische Basis eindeutig gekennzeichnet, bestehende finite Feldgrenzen erhalten, fehlendes/negatives UV nicht als 0 einsetzen, Interpolationstest mit nichtnulligem Bias. Neue QA für neuen HEAD; keine Browser-/Gate-Ausnahme.

## Infrastrukturkorrektur nach zweitem APT-Timeout
- HEAD 8f8ba6aa1e20f55746b568d2ed8b0e9fed29c5b0: Vitest 46242617455 (847 passed, 3 skipped), SHA 46242635830 und 6/6 Reviewthreads grün. Source 46242617475 Heavy-browser-state 141282615059 scheiterte erneut vor WebKit-Abnahme (APT Exit 124 nach 300016 ms). Pinned Browserdownloads erfolgreich; fehlende native Bibliotheken nachgewiesen.
- Begrenzter alternativer HTTPS-Archivmirror https://mirrors.edge.kernel.org/ubuntu/ (https://mirrors.kernel.org/; https://ubuntu.com/project/docs/release-team/mirrors/), vorhandene Security-URLs, Suites, Keyrings und Signatur-/Valid-Until-/TLS-Prüfungen nicht ändern. Per-Invocation APT-Konfiguration mit Error-Mode any, 20 s HTTP(S)-Timeout, einem Acquire-Retry, bestehendem 300 s Root-Prozesslimit; danach beide echten Engine-/DOM-Checks und volle Browserregression unverändert. Kein neuer Workflow, keine neue Berechtigung, keine Wiederholung ohne neuen Nachweis. Alternative Mirror-Erreichbarkeit im tatsächlichen GitHub-Runner erst durch CI nachweisen.
