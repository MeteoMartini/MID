# Eine Prognoseansicht je Zeitraum, alle Diagramme erhalten

Nutzerpräzisierung vom 20.12.2026 per Screenshot: Übersicht / Diagramme / Tabelle je 7d und 14d konsolidieren; die jeweiligen Diagramme erhalten.

## Umsetzung

Die tatsächliche gemeinsame ForecastWorkspace-Seite zeigt alle fünf Tagesdiagramme gleichzeitig: Temperatur mit Tmin/Tmax, Niederschlagsmenge, tägliche Niederschlagswahrscheinlichkeit, Wind/Böen und Sonnenscheindauer. Auf breiten Flächen steht die Temperatur über einem Zweispaltenraster, auf Smartphones werden alle Diagramme untereinander dargestellt. Der kleine „Direkt zu“-Zugriff verschiebt den Tastaturfokus zum Diagramm und ersetzt oder versteckt keine Inhalte. Kein zusätzlicher Übersicht-/Diagramme-/Tabellenmodus, kein weiterer Profilspeicher.

Danach folgt genau eine Tagesliste mit den bisherigen aufklappbaren Tagesdetails; die ergänzende Tabelle nutzt dieselbe kanonische Projektion. Die vorhandene originale Stundenkurve (7d) und die vorhandene Ensembleanalyse (14d) bleiben über „Weitere Diagramme“ in Kompakt und Profi erreichbar. Nur die Informationsdichte und zusätzliche Metadaten unterscheiden sich. Der originale Stundenplot erhält jetzt auch ausdrücklich die eingestellte Windeinheit.

Die bisher fehlende Wahrscheinlichkeitskurve verwendet ausschließlich die vorhandene validierte tägliche Wahrscheinlichkeit. Sie bleibt von der Niederschlagsmenge und Ensembleübereinstimmung getrennt, bekommt keine erfundenen Quantilgrenzen und erhält echte Null/Missing-Fälle. Für alle anderen Diagramme wird die unveränderte gemeinsame forecastSeries-Projektion verwendet. Die Punkt-/Modellvergleichs-/Median-/Originalquantil-Semantik des Meteorologie-Folgedonors bleibt erhalten; keine Datenfusion, Rohwerte, Zeitfenster oder amtliche Warnungen geändert.

## Identität und Koordination

Promovierte Stable bei Beginn: .647 374b09ba6018a889078fe0b6fa3d3ad801f24c1d / Tree 9d609290401f06db376b9086494d7d2aba9b2102. Aktiver R2-Ready-Kandidat #1284: cb6daa3fdf6edb481e7b709f5cf3994f4a8ed0a7 / Tree 8725ceeaa18b5f194cf88bc0135c45599043974d. Dieser produktive Train wird hier nicht beschrieben oder erneut aktiviert.

Diese zusätzliche Präzisierung ist auf dem bereits gesicherten, vorhandenen Meteorologie-Folgepaket db3ba6b0900d46ce36fec826544e873f0d2ff93a / Tree b4082587b1b410ab3b94bb5cb96172fa13ec9ba5 vorbereitet. Sie bildet keinen neuen Vorbereitungsschwerpunkt, PR oder Release-Train. LC2.52 führt exklusiv den Intake nach tatsächlicher Promotion und frischer Stable-Integration. NO_QUEUE / NO_READY / keine Versionsreservierung; keine Workflow-, Datenautoritäts-, Rechte-, Kosten- oder Budgetänderung.

## Prüfung und Grenzen

Die zwei zusätzlichen Unitfälle prüfen den unabhängigen PoP-Plot mit Null/Missing/Verfügbarkeitsflags und ohne erfundene Ensemblegrenzen sowie alle fünf Diagramme und die zusätzlichen Plotzugriffe in beiden Horizonten/Detailgraden. Der vorhandene echte ForecastCockpit-Browserharness behält seine 42 Primär- und 96 Windeinheiten-Kontexte, Tastatur-/Tages-/Horizon-/Orts-/Zeitzonen-/Ensemblefallback-/200%-Assertions und erhält zusätzlich verpflichtende Sichtbarkeitsprüfungen für alle fünf Diagramme, den Fokus der Sprungnavigation und die originale Stundenkurve auch in Kompakt. Die Datumsüberlappung wird pro tatsächlichem Diagramm geprüft.

Types und vollständige lokale Unit-Suite: 1642 PASS / 5 unveränderte bedingte Skips. Browser-/Build-/Budgetergebnisse werden nach vollständigem Abschluss SHA-/Tree-gebunden in der bestehenden Übergabe erfasst. Kein aktuelles Source-/Native-/Release-PASS daraus ableiten. Physische Geräte, WidgetKit und VoiceOver bleiben getrennte Nachweise. Der übrige appweite Redesignumfang bleibt offen.
