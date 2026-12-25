# Karten: Ersatz bei DWD-Ausfall, Flächen statt leerer Linienkarten

## Ausfall des DWD-Kartendienstes
**Befund (live, 25.12.2026, ab etwa 09:35 MEZ):** `maps.dwd.de` antwortete direkt über 25 s nicht. Alle Karten aus eigenen geprüften Dateien erschienen weiter in unter 2 s; Druck, Stundenniederschlag und Summen von ICON-EU, ICON Global und AICON blieben leer.

**Regel:** Der WMS bleibt erste Wahl (feineres Raster, stündliche Termine). Liegt nach 8 s kein Bild vor, zeigt die Karte das veröffentlichte Feld desselben Modells, mit Hinweis, Rasterweite und Knopf „DWD-Karte erneut laden“. Ein Wechsel von Parameter oder Modell versucht den WMS von selbst wieder.

| Karte | Ersatz | Raster |
|---|---|---|
| Temperatur 2 m, ICON-EU und Global | `temperature` der Übersichtsfelder | 14 / 28 km |
| Niederschlag 1 h, ICON-EU | `rate` der Termine mit genau 1 h Zeitraum | 14 km |
| Bodendruck, ICON-EU und Global | Isobaren und Druckzentren des Synoptikfelds | 14 / 28 km |

Es entsteht keine neue Datei und kein Science-Pin. Ohne Ersatz bleiben AICON, Höhenfelder und die Niederschlagssummen 3 bis 24 h.

## „Auto“ zeigt Flächen
**Befund:** Mit eingeschaltetem Radar wählte „Auto“ für Temperatur, Wind, Böen, Bewölkung und Niederschlag dünne Linien ohne Farbe. In der Startansicht wirkte die Karte leer. ICON-EU und Global zeigten über den WMS dagegen Flächen.

**Regel:** Bei diesen fünf Parametern wählt „Auto“ die Fläche; Radarechos liegen darüber. Nur mit Satellitenbild, das unter der Fläche liegt, bleiben es Linien. Eine ausdrückliche Wahl „Linien“ oder „Flächen“ gilt unverändert.

## Karten ohne Termin zur gewählten Zeit
**Befund:** 13 von 25 geprüften Auswahlen starteten bei „Jetzt“ leer, etwa Niederschlagssummen über 6 bis 24 h und alle Ensemblekarten, mit der Meldung „Kein verifiziertes Raster“. Ihre Termine beginnen später oder liegen 6 bis 12 h auseinander.

**Regel:** Liegt innerhalb von 90 Minuten kein Termin, sagt die Karte das und bietet den nächsten als Knopf an. Die Zeit springt nicht von selbst. Solange die Terminliste lädt, steht „wird geprüft“ statt einer Aussage über fehlende Linien.
