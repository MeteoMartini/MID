# Native .605: vollständige Karten-QA im unveränderten Zeitbudget

## Originalbefund und Reichweite

Source49021160867/1, HEADef18bc07ee6f8d5b42a6e089f72a288cd801987a,
Synthetic1f897c9344efd59f65136928d4457b67ab51f538:
Heavy3/3-Job150782862011 erreichte die780s-Grenze. Fünf vollständige
Kartenprofile bestanden; 1440/dark/classic lief beim Abbruch noch. Kein
AssertionError oder konkreter Produktdefekt wurde protokolliert. Dessen
Endlaufzeit ist zensiert und darf nicht als Null oder bestandener Fall zählen.

Die ursprünglichen Shards1/2 beendeten ihre vollständige Arbeit in565s/395s.
Vier aufwendige1440-Profile waren im dritten Shard sequentiell konzentriert.
Dies belegt ein Verteilungs-/Budgetproblem; eine bestimmte CPU-/Runner- oder
Browserursache ist nicht bewiesen. A/B49018489464/1 bestand auf demselben
Synthetic-Tree vollständig25/25/2212. ArmB-map3 benötigte trotzdem fast13min,
ArmA-map3 etwa6min. Ein bloßer Source-Timeout erhält durch diese Beobachtung
keine automatische Retryfreigabe. Der Originalfehllauf bleibt erhalten.

## Geänderte Zuordnung, gleiche vollständige Arbeit

| Vollständige Fälle | Vorher | Jetzt |
| --- | --- | --- |
| 1440/dark/next | 3/3 | 1/3 |
| 1440/dark/classic | 3/3 | 2/3 |
| 844/dark/next und844/dark/classic | 1/3 | 2/3 |

Damit entstehen10/10/4 statt11/7/6 Fälle. Alle24 Schlüssel aus sechs Breiten,
zwei Themes und zwei Designs bleiben genau einmal enthalten. Die beiden
844/dark-Fälle bleiben im gleichen Zweierbatch. Desktopkontexte bleiben
seriell, kleinere Breiten bei maximalzwei. Alle acht Surroundingsfälle bleiben
genau einmal enthalten, verteilt4/3/1. Die unveränderte vollständige20-Zyklen-
Speicherprobe bleibt ausschließlich in1/3. Keine zusätzliche Matrix, kein neuer
Runner, keine Funktion, Assertion, Wartebedingung oder Qualitätsprüfung entfällt.
Source-/Installer-/A-B-Matrizen sowie780s-Grenze bleiben unverändert.

## Messinterpretation und Abnahme

Aus Original1/2-Wallzeiten, dem91.5s-844/dark-Batch und174.9s für1440/dark/next
folgt eine reine Planprojektion von etwa648s für1/3. Für die nicht abgeschlossene
Source-dark/classic-Dauer wird nur als Planungshilfe der höchste abgeschlossene
Source-Desktopfall197.2s verwendet: etwa684s für2/3; dessen echte Laufzeit bleibt
unbekannt. Der verbleibende dritte Shard ergibt aus den abgeschlossenen
Light-Profilen, dem412-Paar und beobachtetem Vorlauf etwa487s. Verschobene
Surroundingsarbeit und Runnerunterschiede sind darin nicht exakt modelliert.
Diese Werte sind weder neue Messungen noch garantierte Obergrenzen oder P95.

Bestehende Source-/Installer-/Unified-Partitionstests verlangen weiterhin
vollständige und eindeutige24er-Abdeckung, alle acht Surroundingsfälle, dieselbe
GPU-Parallelität, genau eine volle Speicherprobe und sämtliche Pflichtjobs.
Ihre alten Zuordnungs-Goldens werden gezielt an den begründeten Plan angepasst.
Die neue10/10/4-Anforderung scheiterte zunächst am unveränderten11/7/6-Code;
nach der reinen Zuordnungskorrektur bestehen die drei vorhandenen Suiten.
Das ist lokale Vertrags-QA, keine Browser-/Geräte-/Releaseabnahme.

Der neue vollständige HEAD muss wieder kombinierte Draft-QA, vollständige
native A/B und Reviews sowie danach das unveränderte Source-Gate bestehen.
Historische ef18-Ergebnisse werden nicht auf den neuen Commit übertragen.
Erst die echten nativen Shard-/Abschlussbelege qualifizieren die neue
Verteilung. Keine Timererhöhung, Assertionlockerung, blinde Wiederholung,
Claim-/Rootänderung oder Veröffentlichung aus diesem Dokument.
