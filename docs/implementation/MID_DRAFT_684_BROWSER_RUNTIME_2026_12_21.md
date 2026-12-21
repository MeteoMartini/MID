# Enges Draft-Laufzeitfenster · natürliche Originalmessungen

Basis: promovierte .654 fc4e18a20cdc28ec8cb3fb8c2c042aa53add6be6 / Tree 29427736f0146bb3597ba282bbb2ca0ece89491c. Keine neue Kosten-, Rechte- oder Publisherautorität. MID_COST_GOVERNANCE_CONTRACT.md erlaubt technische Ressourcenlimits anhand SHA-gebundener Ist-Messungen, Qualitätsnutzen, gesamtem Aufwand, Fehler-/Retry- und Ausfallrisiko begründet enger oder weiter zu kalibrieren. Finanz- und Qualitätsgrenzen bleiben eigenständig.

## Originale und Messgrenzen

| Run/Attempt | Belegter Befund | Grenze |
|---|---|---|
| 50825896816/1, 3e0 | Source-Regexfehler als 494. Aufruf nach rund 938 s; fünf echte Browseraufrufe 815,3 s. | Anderer kombinierter Scope, kein Gesamt-PASS. |
| 50829580404/1, f0 | Alle 689 ausgewählten Regressionen bis 15:21:58Z beendet; danach ursprüngliche native Modellbrowserprüfung bestanden, Kartenpilot noch laufend beim Abbruch 15:25:44Z. | Anderer kombinierter Scope, kein Gesamt-PASS. |
| 50834208046/1, bb2 | Jobstart 15:28:20Z, Testausführung 15:28:39Z, Abbruch 15:48:33Z während Portalprüfung. 470 von 684 Aufrufen begonnen, 214 noch nicht begonnen; kein neuer Assertionfehler im Original. | Derselbe enge R4-Scope, keine Vollabnahme aus Abbruch. |

Der letzte R4-Originaljob benötigte für Forecast-Persistenz 253,8 s, Ortsvergleich 216,9 s, Favoriten 199,5 s, CSS-Projektion 180,1 s und Build-Parität 91,0 s; danach lief die vollständige Portalprobe bis zum Jobabbruch. Die ältere schnellere Kohorte ist keine verlässliche Obergrenze. Zeiten zwischen Original-START-Zeilen enthalten Prozessstart/Nachlauf und sind keine isolierten Renderzeiten. P50/P95 und langfristiger Nettoeffekt mangels vergleichbarer vollständiger natürlicher Kohorte n/a.

## Enger Eingriff

Ausschließlich timeout-minutes des bestehenden draft-regression-preflight-Jobs 20→25 in kanonischer Quelle und aktivem identischem Spiegel. Fünf Minuten zusätzliches maximales Ausführungsfenster; kein neuer Job/Runner/Scheduler, keine Parallelität, kein automatischer Retry oder Test-Reuse. Der unveränderte 8-Minuten-Timeout je Kindprozess und jede Assertion bleiben. Alle 684 Prüfungen und erforderlichen Browser/GPU-/Originaldaten-/A-B-/Signer-/Consumer-/Produktionsgates müssen weiterhin vollständig erfolgreich laufen. Source- und Installerbudgets unverändert; kein anderer Timeout wird verändert.

Die 25 Minuten sind eine begrenzte Kapazitätsentscheidung für den nachweislich zu kurzen gemeinsamen seriellen Draftjob, kein behaupteter gemessener Nettovorteil. Nutzennachweis: vollständiger nativer Abschluss desselben tatsächlichen R4-Scopes ohne Testauslassung, unveränderte Original-Source-/Produktionsfreigaben und spätere natürliche Vergleichskohorten. Reicht das Fenster weiterhin nicht oder scheitert eine Einzelprüfung, bleibt HOLD; keine fortlaufende Budgetanhebung/Retry-Schleife. Dann kohärenten Scope oder sichere Lastverteilung separat untersuchen. Geldbudgets unverändert; öffentliches Repository und vorhandener Standardrunner, keine neue kostenpflichtige Umgebung.

## Provenienz nach Umgebungsausfall

Der lokale letzte Workflowcheck blieb durch die offline gegangene Umgebung unbestätigt. Kein lokaler PASS daraus. Der Patch wird ausschließlich auf den erneut verifizierten GitHub-Head bb2e2a27dc97dc1ae49f678d09fa63527e9134d7 / Tree c5d4fff5aa30a04ebc7e6c93129b7cce1bebe044 projiziert; beide Workflowquellen vorab blobgleich 59cf3f8097331d6ba334d387cc52eae5f53ef8b1. Danach vollständige neue native Prüfung. Der lokale unveröffentlichte Budgetarbeitsstand darf nach Rückkehr erst verglichen/SHA-gesichert werden; keine blinde Synchronisation oder Aussage über seinen Ausführungsstatus.
