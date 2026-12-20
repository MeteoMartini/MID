# Eine Prognoseansicht je Zeitraum, originale Übersicht zuerst

Die neueste Nutzerpräzisierung vom 20.12.2026 ersetzt die vorherige stets geöffnete Diagrammgalerie: Einzeldiagramme optional aufklappbar, bei 7d die ursprüngliche Stundenkurve oben, bei 14d die Ensemble-Übersicht oben.

## Umsetzung

Die gemeinsame ForecastWorkspace-Seite zeigt unmittelbar nach Überschrift und Zusammenfassung die originale Primärübersicht. SevenDayCurveOverview bleibt mit echten Stundenwerten und der eingestellten Windeinheit erhalten; für 14 Tage wird das vorhandene EnsemblePanel aus dem echten App-Laufzeitpfad eingebettet. Beides ist in Kompakt und Profi initial sichtbar.

Darunter stehen fünf einzeln aufklappbare native Details: Temperatur mit Tmin/Tmax, Niederschlagsmenge, tägliche Wahrscheinlichkeit, Wind/Böen und Sonnenscheindauer. Alle starten geschlossen. Mehrere können unabhängig geöffnet werden; nur geöffnete Diagramme werden projiziert und gerendert. Aufklappzustände bleiben getrennt je 7d/14d erhalten und werden bei tatsächlichem Orts-/Zeitzonenwechsel zurückgesetzt. Es gibt keinen zusätzlichen Übersicht-/Diagramme-/Tabellenmodus und keinen zweiten Profilspeicher.

Genau eine Tagesliste mit den originalen Tagesdetails und eine ergänzende Tabelle verwenden dieselbe kanonische Projektion. Die zusätzliche Einordnung und Wetterphasen bleiben auf Nachfrage erreichbar. Nur die Informationsdichte und zusätzliche Metadaten unterscheiden Kompakt und Profi, nicht die Qualität oder Verfügbarkeit der Primärdiagramme.

Die Prognosefläche und ihre geöffneten Bedienelemente erben die vorhandene App-Schrift. Die gemeinsame Signalkurvenlegende zeigt Balken für Mengen/Wahrscheinlichkeit/Sonne, Linien für verbundene Verläufe und Punkte für isolierte Werte; Farbschlüssel folgen den tatsächlich vorhandenen Serienfarben einschließlich der ECMWF-Palette. Vollständig fehlende Serien erhalten keinen irreführenden Farbschlüssel. Echte Quantilgrenzen und die bisherige Einheiten-/Spannenbeschreibung bleiben erhalten.

Die Wahrscheinlichkeitskurve verwendet ausschließlich die validierte tägliche Wahrscheinlichkeit, getrennt von Niederschlagsmenge und Ensembleübereinstimmung. Keine erfundenen Quantile, keine Nullwerte für Missing. Die Punkt-/Modellvergleichs-/Median-/Originalquantil-Semantik des Meteorologiepakets bleibt unverändert. Keine Datenfusion, Rohwerte, Zeitfenster oder amtlichen Warnungen geändert.

## Identität und Koordination

Promovierte Basis: .648 a289e2e0c6e4335bb7e5005fc40af9225b458995 / Tree 3ec26193ff7fb3f157528e59984055b1b2d27ca9. Gemeinsamer Nachfolger #1285, ursprünglicher kombinierter Head ae7831f2539a35d7b97cdb65a3f2ec8e8319f749 / Tree 16ff9644eba785343f218893192a81ecf47dadaf. Dieser alte Head enthält die neueste Korrektur noch nicht; seine früheren PASS gelten nicht für den neuen Tree.

Kein zusätzlicher PR, Vorbereitungsschwerpunkt, Publisher, Workflow oder Release-Train. LC2.52 führt exklusiv den Intake nach frischer exakter Head-/Stable-Abnahme. Keine Schutz-, Rechte-, Kosten-, Datenautoritäts-, Abhängigkeits- oder Budgetänderung. R4–R11 und die vollständige Ab-jetzt-Neugestaltung bleiben offen.

## Prüfung und Grenzen

Die Browserprüfung verwendet den echten ForecastCockpit und die tatsächlichen CSS-Module: 42 Primärkontexte und 96 Windeinheiten-Kontexte bleiben erhalten. Sie prüft zusätzlich die Reihenfolge der originalen Primärübersichten, alle fünf unabhängigen Auf-/Zu-Zustände, Plot-Unmounts, Zustandswechsel zwischen Horizonten, Kontextreset, Tastatursteuerung, Schriften, Legenden, Tabelle, Ensemblefallback, Reflow und 200 Prozent Text. Die zusätzliche Variante MID_FORECAST_FULL_DETAILS_QA=1 bindet außerdem die originalen App-Forecast-Tagesdetails und das echte EnsemblePanel ein; kontrollierte Testdaten sind keine Produktionsprognose.

Beide TypeScript-Projekte und die vollständige Unit-Suite: 1643 PASS / 5 unveränderte bedingte Skips. Browser-, Build- und Budgetergebnisse werden nach vollständigem Abschluss an den tatsächlichen Tree gebunden in der bestehenden Übergabe erfasst. Kein aktuelles Source-/Native-/Release-PASS daraus ableiten. Alle 1103 registrierten Regressionen und ihre historischen Shards bleiben erhalten; nur die durch die ausdrückliche Nutzerentscheidung überholte Mount-Annahme der originalen 7d-Kurve wird präzisiert. Physische Geräte, native Builds, WidgetKit und VoiceOver bleiben getrennte Nachweise.
