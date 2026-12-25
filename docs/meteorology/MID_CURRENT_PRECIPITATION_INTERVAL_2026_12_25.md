# Aktueller Niederschlag: Zeitraum des Modellwerts

Stand: 25.12.2026, Basis Stable v0.9.85.688 (`6f94d41b96e6d1bc0b4b4734bad3bfc3b68298bb`).

**Fehler:** Der Anbieter liefert unter `current` die Summe der letzten `interval` Sekunden, meist
900 (15 Minuten). MID behandelte sie als Stundensumme. Ohne Radar und Messstation war die
Niederschlagsrate dadurch viermal zu klein, die Stärke oft eine Stufe zu niedrig. Beispiel: 0,6 mm in
15 Minuten erschienen als 0,6 statt 2,4 mm/h.

Mit Radar oder Station wurde die Schneemenge des Modells (15 Minuten) neben eine Stundenrate oder
eine Messung gestellt, auch wenn die Messung 0 war.

**Änderung:** Der Zeitraum kommt aus `interval` (`src/currentPrecipitationInterval.ts`). Regen,
Schauer und Schnee folgen der angezeigten Menge. Die Detailkarte nennt den Bezug: „je h“ beim
Radar, „in 15 min“ beim Modell, „in 10 min“ bei einer Station. Ohne Intervallangabe gilt wie bisher
eine Stunde.

Betroffen sind vor allem Orte ohne Radar- oder Stationswert. Vorhersage und Warnungen ändern sich
nicht.

**Trockenes Radar:** Meldete ein frisches Standortradar 0 mm/h, nannte die Karte trotzdem „leichter
Regen · 0 mm/h · leicht“, wenn der Stundencode noch Regen enthielt. Jetzt zeigt der aktuelle Zustand
den Himmel. Sprühregen, gefrierender Niederschlag und beobachtete Erscheinungen bleiben erhalten,
weil Radar schwachen Niederschlag übersehen kann. Schwacher Schneefall kann ohne Beobachtung
ebenfalls übersehen werden.
